// Comprehensive verification for all round-3 bug fixes and new workbench features.
// Uses temporary synthetic fixtures only; never reads or touches author manuscripts.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { zipSync, unzipSync, strToU8, strFromU8 } from 'fflate'
import { DatabaseSync } from 'node:sqlite'
import { QibiStore, QibiError } from '../lib/store.js'
import { QibiExtras } from '../lib/extras.js'
import { parseSourceFile } from '../lib/parser.js'
import { buildDocx, buildEpub } from '../lib/export-formats.js'
import { buildPrompts } from '../lib/ai.js'
import { generateContinuityDraft } from '../lib/continuity-ai.js'
import { activate } from '../lib/host.js'
import { detectGenreProfileId, detectGenreSuggestion, resolveGenreProfile, moodById } from '../src/genre-profiles.js'
import { convertQuotes, analyzeProseHealth, groupDiffHunks, mergeSelectedHunks } from '../src/prose-tools.js'
import { computeLineDiff } from '../src/diff.js'
import { build } from 'esbuild'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-qibi-v16-'))
const cleanups = []
const stores = []

try {
  // 1. Streaming EPUB decompression guard (forged oversized actual output >20MB single entry)
  const bigBuf = new Uint8Array(21 * 1024 * 1024)
  bigBuf.fill(65) // 'A' compresses tiny (~20KB) yet expands >20MB
  const bombZip = zipSync({
    'mimetype': [strToU8('application/epub+zip'), { level: 0 }],
    'META-INF/container.xml': strToU8('<container><rootfiles><rootfile full-path="OEBPS/c.opf"/></rootfiles></container>'),
    'OEBPS/c.opf': strToU8('<package><manifest><item id="c1" href="ch1.xhtml"/></manifest><spine><itemref idref="c1"/></spine></package>'),
    'OEBPS/ch1.xhtml': bigBuf,
  })
  const bombPath = path.join(root, 'bomb.epub')
  fs.writeFileSync(bombPath, Buffer.from(bombZip))
  await assert.rejects(() => parseSourceFile(bombPath, 'epub'), /上限|过大|too large|20/i)

  // Also ensure a normal EPUB extracts cleanly via streaming unzip
  const goodEpub = buildEpub({
    novel: { title: '试读', author: '甲' },
    chapters: [{ title: '第一章 初遇', content: '春风拂面。\n旧巷石阶。', volume_id: 1, volume_title: '第一卷 山河' }],
    hasVolume: true,
  })
  const goodPath = path.join(root, 'good.epub')
  fs.writeFileSync(goodPath, goodEpub)
  const parsed = await parseSourceFile(goodPath, 'epub')
  assert.ok(parsed.sample.includes('春风拂面'), 'streaming EPUB parser should read valid EPUB')

  // 2. DOCX & EPUB archive structure validity
  const docx = buildDocx({
    novel: { title: '山海手记', author: '作者乙', genre: '文艺', status: '连载中', intro: '一段序言。' },
    chapters: [{ title: '第一章', content: '第一段\n第二段', volume_id: 1, volume_title: '卷一' }],
    hasVolume: true,
  })
  const docxFiles = unzipSync(new Uint8Array(docx))
  assert.ok(docxFiles['[Content_Types].xml'])
  assert.ok(strFromU8(docxFiles['word/document.xml']).includes('山海手记'))
  assert.ok(strFromU8(docxFiles['word/document.xml']).includes('卷一'))

  const epubFiles = unzipSync(new Uint8Array(goodEpub))
  assert.equal(strFromU8(epubFiles.mimetype), 'application/epub+zip')
  assert.ok(epubFiles['META-INF/container.xml'])
  assert.ok(epubFiles['OEBPS/content.opf'])
  assert.ok(epubFiles['OEBPS/vol1.xhtml'], 'EPUB should include volume divider page when hasVolume is true')
  assert.ok(strFromU8(epubFiles['OEBPS/nav.xhtml']).includes('第一卷 山河'), 'EPUB nav TOC should include volume title')
  assert.ok(strFromU8(epubFiles['OEBPS/ch1.xhtml']).includes('旧巷石阶'))

  // 3. Store atomic chapter guards, volumes, character appearances, backups cleanup, PRAGMA data_version
  const store = new QibiStore({ dataDir: root })
  stores.push(store)
  const novel = store.createNovel({ title: '长街灯火', genre: '言情' }).novel
  const otherNovel = store.createNovel({ title: '别册', genre: '玄幻' }).novel
  const vol1 = store.createVolume({ novelId: novel.id, title: '第一卷 初逢' }).volumes[0]
  const otherVol = store.createVolume({ novelId: otherNovel.id, title: '外卷' }).volumes[0]

  // createChapter with atomic content + volumeId
  assert.throws(
    () => store.createChapter({ novelId: novel.id, title: '错卷章', content: '正文', volumeId: otherVol.id }),
    { code: 'VOLUME_NOT_FOUND' },
  )
  const ch1 = store.createChapter({ novelId: novel.id, title: '第一章 灯下', content: '林栖言站在廊下。阿言望向长街。', volumeId: vol1.id }).chapter
  assert.equal(ch1.content, '林栖言站在廊下。阿言望向长街。')
  assert.equal(store.chapters(novel.id)[0].volumeId, vol1.id)

  // Atomic saveChapter guards
  assert.throws(
    () => store.saveChapter({ chapterId: ch1.id, content: '新内容', requireTokenIfNonEmpty: true }),
    { code: 'TOKEN_REQUIRED' },
  )
  assert.throws(
    () => store.saveChapter({ chapterId: ch1.id, content: '   ', expectedToken: ch1.token, allowEmpty: false }),
    { code: 'EMPTY_WRITE' },
  )
  assert.throws(
    () => store.saveChapter({ chapterId: ch1.id, content: '林栖言站在廊下。', expectedToken: ch1.token, allowTruncate: false }),
    { code: 'TRUNCATED_WRITE' },
  )

  // updateChapter volumeId move & reset to null
  assert.throws(() => store.updateChapter({ chapterId: ch1.id, volumeId: otherVol.id }), { code: 'VOLUME_NOT_FOUND' })
  store.updateChapter({ chapterId: ch1.id, volumeId: null })
  assert.equal(store.chapters(novel.id)[0].volumeId, null)
  store.updateChapter({ chapterId: ch1.id, volumeId: vol1.id })
  assert.equal(store.chapters(novel.id)[0].volumeId, vol1.id)

  // characterAppearances reverse lookup (primary + alias)
  const hero = store.createCharacter({ novelId: novel.id, name: '林栖言', alias: '阿言' }).characters[0]
  const apps = store.characterAppearances(novel.id, hero.id)
  assert.equal(apps.length, 1)
  assert.equal(apps[0].chapterId, ch1.id)
  assert.equal(apps[0].ordinal, 1)
  assert.equal(apps[0].count, 2)

  // deleteNovel cleans up chapter-backups belonging only to deleted novel
  const tempNovel = store.createNovel({ title: '待删作品' }).novel
  const tempCh = store.createChapter({ novelId: tempNovel.id, title: '临时章', content: '临时的故事正文。' }).chapter
  const removed = store.deleteChapter({ chapterId: tempCh.id, confirm: true })
  assert.ok(fs.existsSync(removed.backupPath))
  store.deleteNovel({ novelId: tempNovel.id, confirm: true })
  assert.equal(fs.existsSync(removed.backupPath), false, 'deleteNovel should clean up that novel backup JSON')

  // PRAGMA data_version signature update when external writer modifies DB
  const sigBefore = store.signature()
  assert.match(sigBefore, /^dv\d+\|/)
  const extDb = new DatabaseSync(path.join(root, 'novelforge.db'))
  extDb.prepare("UPDATE chapters SET title = title || ' ' WHERE id = ?").run(ch1.id)
  extDb.close()
  assert.notEqual(store.signature(), sigBefore)

  // Distilled source pre-decode size limit & complete validation
  const author = store.createDistilledAuthor({ name: '样本作者' })
  const srcInit = store.initDistilledSource({ authorId: author.id, filename: 'big.txt', size: 100 })
  assert.throws(
    () => store.appendDistilledSource({ sourceId: srcInit.sourceId, base64: 'A'.repeat(11_500_000) }),
    { code: 'BAD_ARGUMENT' },
  )
  store.appendDistilledSource({ sourceId: srcInit.sourceId, base64: Buffer.from('你好').toString('base64') })
  await assert.rejects(
    () => store.completeDistilledSource({ sourceId: srcInit.sourceId, expectedSize: 100 }),
    /字节数不匹配/,
  )

  // 4. QibiExtras read/save/readonly/delete isolation
  const extras = new QibiExtras(store)
  assert.equal(fs.existsSync(extras.filePath), false, 'reading extras must not create file')
  assert.equal(extras.read(novel.id).genreProfile, 'auto')
  assert.equal(fs.existsSync(extras.filePath), false)
  extras.save(novel.id, {
    genreProfile: 'romance',
    moods: { [String(ch1.id)]: 'tension' },
    relationships: [{ id: 'r1', fromName: '林栖言', toName: '周渡', callFromTo: '周先生', callToFrom: '阿言' }],
  }, QibiError)
  assert.ok(fs.existsSync(extras.filePath))
  assert.equal(extras.read(novel.id).genreProfile, 'romance')
  assert.equal(extras.read(otherNovel.id).genreProfile, 'auto')
  store.setWritable(false)
  assert.throws(() => extras.save(novel.id, { genreProfile: 'mystery' }, QibiError), { code: 'READ_ONLY' })
  store.setWritable(true)
  extras.deleteNovel(novel.id)
  assert.equal(extras.read(novel.id).genreProfile, 'auto')

  // 5. exportNovel filtering + binary + exportArchive
  const ch2 = store.createChapter({ novelId: novel.id, title: '第二章 独行', content: '夜雨连绵。' }).chapter
  store.updateChapter({ chapterId: ch2.id, status: '已发布' })
  const pubOnly = store.exportNovel({ novelId: novel.id, format: 'markdown', onlyPublished: true })
  assert.equal(pubOnly.chapters, 1)
  const volOnly = store.exportNovel({ novelId: novel.id, format: 'docx', volumeId: vol1.id })
  assert.equal(volOnly.binary, true)
  assert.equal(volOnly.chapters, 1)
  const arch = store.exportArchive(novel.id, { genreProfile: 'romance' })
  assert.equal(arch.archive.schema, 'dsh-qibi-archive/v1')
  assert.equal(arch.archive.chapters.length, 2)
  assert.equal(arch.archive.chapters[0].volume_id, vol1.id, 'exportArchive must preserve chapter volume_id')
  assert.equal(arch.archive.extras.genreProfile, 'romance')

  // 6. Genre profiles + freeform hybrid protection
  assert.equal(detectGenreProfileId('古言甜宠'), 'romance')
  assert.equal(detectGenreProfileId('宫斗权谋'), 'historical')
  assert.equal(detectGenreProfileId('刑侦悬疑'), 'mystery')
  assert.equal(detectGenreProfileId('散文治愈'), 'literary')
  assert.equal(detectGenreProfileId('修仙奇幻'), 'xianxia')
  assert.equal(detectGenreProfileId(''), 'general')
  assert.equal(detectGenreProfileId('赛博志怪言情'), 'freeform')
  assert.equal(detectGenreProfileId('梦境哲学悬疑'), 'freeform')
  assert.equal(detectGenreProfileId('实验寓言'), 'freeform')
  assert.equal(detectGenreSuggestion('赛博志怪言情')?.hybrid, true)
  assert.equal(resolveGenreProfile('auto', '现言').stateLabels.realm, '感情阶段')
  assert.equal(resolveGenreProfile('mystery', '现言').stateLabels.realm, '嫌疑 / 身份')
  assert.equal(resolveGenreProfile('freeform', '现言', { realm: '梦层深度' }).stateLabels.realm, '梦层深度')
  assert.equal(moodById('tension')?.label, '拉扯')

  // 6b. Freeform extras normalization (authorRules, whitelist, custom labels/moods/categories)
  const exFree = extras.save(novel.id, {
    genreProfile: 'freeform',
    authorRules: '允许长独白，不要强加爽点。',
    styleWhitelist: ['微微一笑', '微微一笑', '然而'],
    customStateLabels: { realm: '异化程度', invalidKey: '跳过' },
    customMoods: ['荒诞', '荒诞', '失重'],
    codexCategories: ['梦层法则'],
    codex: [
      { id: 'c1', category: '梦层法则', title: '回声镜', content: '可以映出昨天的雨。' },
      { id: 'c-secret', category: '终局真相', title: '镜后真凶', content: '只有作者自己知道的剧透。', secret: true },
      { id: 'c-later', category: '后期设定', title: '星海古门', content: '第2章以后才会揭示的门扉。', fromChapter: 2 },
    ],
    factions: [
      { id: 'f1', name: '白鸦会', stance: '暗中守门', leader: '周渡', territory: '北港钟楼', relations: '与巡夜司对峙' },
      ...Array.from({ length: 35 }, (_, idx) => ({ id: `fx-${idx}`, name: `路人帮派${idx}`, stance: '占位', territory: '远方' })),
      { id: 'f-rel', name: '雾灯司', stance: '与本章相关', territory: '旧街', note: '被第1章正文提到过的势力' },
    ],
    locations: [{ id: 'l1', region: '北港', name: '旧钟楼', direction: '港湾最北', faction: '白鸦会', neighbors: '南接雾堤码头', feature: '每逢大雾回响两声' }],
    relationships: [{ id: 'r1', fromName: '林栖言', toName: '周渡', stage: '试探', callFromTo: '周先生', callToFrom: '阿言' }],
    timeline: [{ id: 't1', strand: '梦境', major: true, dateLabel: '第三夜', title: '镜碎', detail: '失踪的怀表出现。' }],
  }, QibiError)
  assert.equal(exFree.genreProfile, 'freeform')
  assert.equal(exFree.authorRules, '允许长独白，不要强加爽点。')
  assert.deepEqual(exFree.styleWhitelist, ['微微一笑', '然而'])
  assert.deepEqual(exFree.customStateLabels, { realm: '异化程度' })
  assert.deepEqual(exFree.customMoods, ['荒诞', '失重'])
  assert.deepEqual(exFree.codexCategories, ['梦层法则'])

  // 7. Prose tools: convertQuotes, analyzeProseHealth, hunk diff selective merge
  const quoted = convertQuotes('他说"你好"，她回\'it\'s fine\'。\n```js\nconst a = "keep"\n```')
  assert.equal(quoted, '他说“你好”，她回‘it\'s fine’。\n```js\nconst a = "keep"\n```')
  const health = analyzeProseHealth('她微微一笑。"真的吗？"她轻轻的说。\n\n“好啊。”他嘴角勾起，空气仿佛凝固。\n\n然而他走了。\n然而他停了。\n然而他回头了。')
  assert.ok(health.cliches.some(c => c.phrase === '微微一笑'))
  assert.ok(health.deHints.length >= 1)
  assert.ok(health.repeatedOpeners.some(o => o.opener === '然而'))
  assert.ok(health.punctuation.straightQuotes === 2)
  assert.ok(health.dialogueRatio > 0)
  const neutralObs = analyzeProseHealth('她微微一笑。\n然而他走了。\n然而他停了。\n然而他回头了。', {
    neutral: true,
    whitelist: ['微微一笑', '然而'],
  })
  assert.equal(neutralObs.score, null)
  assert.equal(neutralObs.cliches.length, 0)
  assert.equal(neutralObs.repeatedOpeners.length, 0)
  const charOpenerCheck = analyzeProseHealth('陆砚抬头看着窗外。\n陆砚拿起游标卡尺。\n陆砚推开了门。', {
    characterNames: ['陆砚'],
  })
  assert.equal(charOpenerCheck.repeatedOpeners.length, 0, 'character name openers must not trigger penalty')
  assert.equal(charOpenerCheck.characterOpeners[0].opener, '陆砚')
  assert.equal(charOpenerCheck.score, 100)
  const ops = computeLineDiff('A\nB\nC\nD\nE', 'A\nB2\nC\nD2\nE')
  const hunks = groupDiffHunks(ops)
  assert.equal(hunks.length, 2)
  assert.equal(mergeSelectedHunks(ops, new Set([0])), 'A\nB2\nC\nD\nE')
  assert.equal(mergeSelectedHunks(ops, new Set([1])), 'A\nB\nC\nD2\nE')

  // 8. AI prompts: >12k rewrite blocked, continue allowed, refine mode, genre editorial review
  const longText = '字'.repeat(12_500)
  assert.throws(
    () => buildPrompts({ mode: 'polish', context: '', content: longText }),
    { code: 'CONTENT_TOO_LONG' },
  )
  const contPrompt = buildPrompts({ mode: 'continue', context: '', content: longText })
  assert.ok(contPrompt.prompt.includes('前文已截断'))
  const refinePrompt = buildPrompts({ mode: 'refine', context: 'ctx', refineFrom: '原草稿', extra: '再克制一点' })
  assert.ok(refinePrompt.prompt.includes('原草稿'))
  assert.ok(refinePrompt.prompt.includes('再克制一点'))
  const romanceReview = buildPrompts({ mode: 'review', context: '', content: '正文', genreProfile: 'romance' })
  assert.ok(romanceReview.prompt.includes('OOC'))
  const ffReview = buildPrompts({ mode: 'review', context: '', content: '正文', genreProfile: 'freeform', authorRules: '世界没有线性时间。' })
  assert.ok(ffReview.prompt.includes('本书创作公约'))
  assert.ok(ffReview.prompt.includes('世界没有线性时间'))
  assert.ok(ffReview.system.includes('本书创作公约'))
  assert.equal(ffReview.prompt.includes('毒点'), false)
  const ffAnalyze = buildPrompts({ mode: 'analyze', context: '', content: '正文', genreProfile: 'freeform' })
  assert.equal(ffAnalyze.prompt.includes('金手指'), false)
  const ffDeslop = buildPrompts({ mode: 'deslop', context: '', content: '正文', genreProfile: 'freeform' })
  assert.equal(ffDeslop.prompt.includes('7 Gate'), false)
  const ffSuggest = buildPrompts({ mode: 'suggest', context: '', content: '正文', genreProfile: 'freeform' })
  assert.equal(ffSuggest.system.includes('网文'), false)

  // 9. Continuity AI: empty title rejected + optional allowExcerpt
  const fakeLlm = {
    async *stream() {
      yield {
        type: 'text-delta',
        text: JSON.stringify({
          summary: '本章概要',
          keyEvents: '关键事件',
          cliffhanger: '章末钩子',
          foreshadowing: [
            { title: '', detail: '无标题', evidence: 'xxx' },
            { title: '玉佩裂纹', detail: '伏笔细节', evidence: 'xxx' },
          ],
        }),
      }
      yield { type: 'finish', reason: { kind: 'stop' } }
    },
  }
  await assert.rejects(
    () => generateContinuityDraft({
      chapter: { title: 'c', content: 'x'.repeat(25_000) },
      selection: { provider: 'f', model: 'm' }, llm: fakeLlm,
    }),
    { code: 'CONTENT_TOO_LONG' },
  )
  const contRes = await generateContinuityDraft({
    chapter: { title: 'c', content: 'x'.repeat(25_000) },
    selection: { provider: 'f', model: 'm' }, llm: fakeLlm, allowExcerpt: true,
  })
  assert.equal(contRes.foreshadowing.length, 1, 'candidate without title must be dropped')
  assert.equal(contRes.foreshadowing[0].title, '玉佩裂纹')

  // 10. Tools integration via activate()
  const routes = []
  const tools = []
  const ctx = {
    get() { return undefined },
    effect(fn) { const off = fn(); if (typeof off === 'function') cleanups.push(off); return off },
    connection: { fetch: { register(route) { routes.push(route); return async () => {} } } },
    tools: { register(tool) { tools.push(tool); return () => {} } },
    systemPrompt: { section() { return () => {} } },
  }
  await activate(ctx, { dataDir: root, allowWrite: true })
  const charTool = tools.find(t => t.name === 'qibi_character')
  const expTool = tools.find(t => t.name === 'qibi_export')
  const distillTool = tools.find(t => t.name === 'qibi_distill')
  const chTool = tools.find(t => t.name === 'qibi_chapter')
  const appOut = await charTool.execute({ action: 'appearances', novelId: novel.id, characterId: hero.id })
  assert.equal(appOut.appearances.length, 1)
  assert.ok(charTool.output.render({}, appOut)[0].text.includes('第 1 章'))
  const docxTool = await expTool.execute({ novelId: novel.id, format: 'docx' })
  assert.equal(docxTool.binary, true)
  assert.ok(expTool.output.render({}, docxTool)[0].text.includes('base64'))
  await assert.rejects(() => distillTool.execute({ action: 'create', name: 'x', profile: '{bad' }), /BAD_ARGUMENT/)
  const createdAtom = await chTool.execute({ action: 'create', novelId: novel.id, title: '第三章 工具创建', content: '一行正文', volumeId: vol1.id })
  assert.equal(createdAtom.chapter.content, '一行正文')
  const outTool = tools.find(t => t.name === 'qibi_outline')
  const outRes = await outTool.execute({ action: 'create', novelId: novel.id, title: '主线', content: '内容' })
  assert.ok(outTool.output.render({}, outRes)[0].text.includes('token '))
  const ctxTool = tools.find(t => t.name === 'qibi_context')
  const ctxOut = await ctxTool.execute({ novelId: novel.id, chapterId: ch1.id })
  assert.ok(ctxOut.context.includes('允许长独白，不要强加爽点。'))
  assert.ok(ctxOut.context.includes('回声镜'), 'qibi_context should include Studio codex')
  assert.equal(ctxOut.context.includes('镜后真凶'), false, 'secret item must NEVER leak into qibi_context')
  assert.equal(ctxOut.context.includes('星海古门'), false, 'fromChapter=2 item must stay hidden at chapter 1')
  assert.ok(ctxOut.context.includes('白鸦会'), 'qibi_context should include factions')
  const ctxCh2 = await ctxTool.execute({ novelId: novel.id, chapterId: ch2.id })
  assert.equal(ctxCh2.context.includes('镜后真凶'), false, 'secret item must NEVER leak at later chapters either')
  assert.ok(ctxCh2.context.includes('星海古门'), 'fromChapter=2 item must unlock at chapter 2')
  // Relevance ranking: put '雾灯司' into ch1 outline and verify it beats 35 filler factions!
  const outToolRef = tools.find(t => t.name === 'qibi_outline')
  await outToolRef.execute({ action: 'create', novelId: novel.id, chapterId: ch1.id, title: '雾灯司线索', content: '雾灯司派人来到旧街。' })
  const ctxRel = await ctxTool.execute({ novelId: novel.id, chapterId: ch1.id })
  assert.ok(ctxRel.context.includes('雾灯司'), 'relevance ranking must prioritize faction #37 mentioned in current chapter outline')
  assert.equal(/第\d+章《第\d+章/.test(ctxRel.context), false, 'chapter directory must not double-prefix chapter number')
  assert.ok(ctxOut.context.includes('旧钟楼'), 'qibi_context should include map locations')
  assert.ok(ctxOut.context.includes('[重大事件]'), 'qibi_context should highlight major timeline events')
  assert.ok(ctxOut.context.includes('周先生'), 'qibi_context should include bidirectional call names')
  assert.ok(ctxOut.context.includes('[梦境]'), 'qibi_context should include multi-strand timeline')
  const listOut = await chTool.execute({ action: 'list', novelId: novel.id })
  assert.ok(chTool.output.render({}, listOut)[0].text.includes('第一卷 初逢'), 'qibi_chapter(list) render should include volumeTitle')
  const searchTool = tools.find(t => t.name === 'qibi_search')
  const facSearch = await searchTool.execute({ novelId: novel.id, query: '白鸦会' })
  assert.ok(facSearch.studio.some(h => h.kind === 'faction' && h.title.includes('白鸦会')))
  const locSearch = await searchTool.execute({ novelId: novel.id, query: '旧钟楼' })
  assert.ok(locSearch.studio.some(h => h.kind === 'location' && h.title.includes('旧钟楼')))
  const studioHit = await searchTool.execute({ novelId: novel.id, query: '回声镜' })
  assert.ok(studioHit.studio.some(h => h.kind === 'codex' && h.title.includes('回声镜')), 'qibi_search should cover Studio codex')
  assert.ok(searchTool.output.render({}, studioHit)[0].text.includes('书房命中'))
  const kbTool = tools.find(t => t.name === 'qibi_kb')
  const kbHits = await kbTool.execute({ action: 'query', novelId: novel.id, query: '林栖言', limit: 3 })
  assert.ok(kbHits.hits.every(h => !/^第\d+章\s+第\d+章/.test(h.title)), 'KB chunk title must never double-prefix chapter number')

  // 11. SSR render check for new UI components
  const outExtras = path.join(here, `.extras-ssr-${process.pid}.mjs`)
  await build({
    entryPoints: [path.join(here, '..', 'src', 'ExtrasViews.jsx')],
    outfile: outExtras, bundle: true, format: 'esm', platform: 'node',
    jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment',
    external: ['react'], logLevel: 'silent',
  })
  let extrasUi
  try {
    extrasUi = await import(pathToFileURL(outExtras).href)
  } finally {
    fs.rmSync(outExtras, { force: true })
  }
  const studioHtml = renderToStaticMarkup(React.createElement(extrasUi.StudioTab, {
    novel: { ...novel, genre: '赛博志怪言情' }, chapters: [ch1], characters: [hero],
    extras: { genreProfile: 'auto', authorRules: '', styleWhitelist: [], codex: [], timeline: [], relationships: [], snippets: [], writingLog: {} },
    resolvedGenreProfile: resolveGenreProfile('auto', '赛博志怪言情'), editable: true,
  }))
  assert.ok(studioHtml.includes('书房'))
  assert.ok(studioHtml.includes('创作公约'))
  assert.ok(studioHtml.includes('势力 ('))
  assert.ok(studioHtml.includes('地图布局 ('))
  assert.ok(studioHtml.includes('重大事件'))
  assert.ok(studioHtml.includes('风格观察白名单'))
  const facHtml = renderToStaticMarkup(React.createElement(extrasUi.StudioTab, {
    novel, chapters: [ch1], characters: [hero], initialSub: 'factions',
    extras: { genreProfile: 'freeform', factions: [{ id: 'f1', name: '白鸦会', secret: true, fromChapter: 12 }] },
    resolvedGenreProfile: resolveGenreProfile('freeform', ''), editable: true,
  }))
  assert.ok(facHtml.includes('仅作者私密（不喂给 AI）'))
  assert.ok(facHtml.includes('生效章号'))
  assert.ok(facHtml.includes('第12章起'))
  assert.ok(studioHtml.includes('无模板 / 自由原创'))
  assert.ok(renderToStaticMarkup(React.createElement(extrasUi.ShareCardDialog, {
    open: true, novelTitle: '长街', chapterTitle: '灯下', author: '作者', excerpt: '旧巷雨声。',
  })).includes('金句分享卡片'))
  const obsHtml = renderToStaticMarkup(React.createElement(extrasUi.HealthPanel, {
    content: '微微一笑。', editable: true, neutral: true, whitelist: [],
  }))
  assert.ok(obsHtml.includes('不打分'))
  assert.ok(obsHtml.includes('观察'))
  assert.ok(renderToStaticMarkup(React.createElement(extrasUi.HealthPanel, {
    content: '微微一笑。', editable: true,
  })).includes('参考分'))
  assert.ok(renderToStaticMarkup(React.createElement(extrasUi.AnnotationsPanel, {
    chapterId: ch1.id, items: [{ id: '1', text: '补细节', done: false }], editable: true,
  })).includes('补细节'))

  console.log('PASS: v16-features-check (EPUB bomb guard, DOCX/EPUB/archive export, atomic store/tools, extras, genre profiles, prose tools, hunk diff, AI guards, SSR views).')
} finally {
  for (const off of cleanups.reverse()) await off()
  for (const s of stores.reverse()) { try { s.dispose() } catch { /* ignore */ } }
  assert.ok(path.resolve(root).startsWith(path.resolve(os.tmpdir()) + path.sep))
  fs.rmSync(root, { recursive: true, force: true })
}
