// Targeted offline checks for the UI helpers and hardened bug fixes (temporary fixtures only).
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { zipSync, strToU8 } from 'fflate'
import { QibiStore } from '../lib/store.js'
import { buildContext, buildPrompts } from '../lib/ai.js'
import { parseSourceFile } from '../lib/parser.js'
import { computeLineDiff, diffStats, countProseStats } from '../src/diff.js'
import { DEFAULT_TYPOGRAPHY, normalizeTypography, readTypography, saveTypography, typographyVariables } from '../src/typography.js'
import { resolveDailyBaseline } from '../src/daily-words.js'
import { novelPayload } from '../src/novel-settings.js'

const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-qibi-opt-'))
const handles = []
try {
  // 1. diff.js & prose stats
  const ops = computeLineDiff('a\nb\nc', 'a\nB\nc\nd')
  assert.deepEqual(diffStats(ops), { added: 2, removed: 1 })
  const stats = countProseStats('你好 世界\n第二行。', '你好 世界')
  assert.equal(stats.charsNoSpace, 8)
  assert.equal(stats.selected, 4)
  assert.equal(stats.paragraphs, 2)
  assert.ok(stats.readMinutes >= 1)

  // 2. typography.js
  assert.deepEqual(normalizeTypography(null), DEFAULT_TYPOGRAPHY)
  assert.equal(normalizeTypography({ fontSize: 99, lineHeight: 0.5, dailyGoal: -10 }).fontSize, 22)
  assert.equal(normalizeTypography({ fontSize: 99, lineHeight: 0.5, dailyGoal: -10 }).lineHeight, 1.5)
  assert.equal(normalizeTypography({ fontSize: 99, lineHeight: 0.5, dailyGoal: -10 }).dailyGoal, 0)
  const mem = new Map()
  const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) }
  saveTypography({ font: 'kai', fontSize: 18, lineHeight: 2.0, maxWidth: 'wide', paper: false, dailyGoal: 3000 }, storage)
  const loadedTypo = readTypography(storage)
  assert.equal(loadedTypo.font, 'kai')
  assert.equal(loadedTypo.paper, false)
  assert.equal(typographyVariables(loadedTypo)['--qibi-prose-size'], '18px')

  // 3. daily-words strict number & novelPayload trim compare
  assert.equal(resolveDailyBaseline({ storage, key: 'd1', words: 500, today: '2026-12-20' }).reset, true)
  mem.set('d2', JSON.stringify({ date: '2026-12-20', baseline: null }))
  assert.equal(resolveDailyBaseline({ storage, key: 'd2', words: 500, today: '2026-12-20' }).baseline, 500)
  assert.deepEqual(novelPayload({ title: '  书名  ', author: '甲', genre: '', status: '', intro: '' }, { title: '书名', author: '甲', genre: '', status: '', intro: '' }), {})

  // 4. QibiStore bug fixes & revision preview
  const store = new QibiStore({ dataDir: sandbox })
  handles.push(store)
  const novel = store.createNovel({ title: 'CON' }).novel
  const ch1 = store.createChapter({ novelId: novel.id, title: '开篇' }).chapter
  const ch2 = store.createChapter({ novelId: novel.id, title: '转折' }).chapter
  const body1 = '开端' + '甲'.repeat(7000) + '关键结尾在这里'
  const saved1 = store.saveChapter({ chapterId: ch1.id, content: body1, expectedToken: ch1.token })
  assert.throws(() => store.saveChapter({ chapterId: ch1.id, content: null }), { code: 'BAD_ARGUMENT' })
  const saved1b = store.saveChapter({ chapterId: ch1.id, content: body1 + '\n第二版补充 Alpha', expectedToken: saved1.chapter.token })
  const revs = store.revisions(ch1.id)
  assert.ok(revs.length >= 1)
  const revDetail = store.revision(ch1.id, revs[0].id)
  assert.equal(revDetail.content, body1)

  // Search escaping (% / _) and ASCII case-insensitive snippet
  const wild = store.search('%', novel.id)
  assert.equal(wild.chapters.length, 0, '% should not act as SQL wildcard')
  const alpha = store.search('alpha', novel.id)
  assert.equal(alpha.chapters.length, 1)
  assert.ok(alpha.chapters[0].snippet.includes('Alpha'), 'snippetAround should locate case-insensitive match')

  // Volume header & Windows reserved filename sanitization in export
  const exported = store.exportNovel({ novelId: novel.id, format: 'markdown' })
  assert.equal(exported.filename, '_CON.md')

  // Character state conflict when deleted/missing with expectedToken
  const chInfo = store.createCharacter({ novelId: novel.id, name: '  主角  ' })
  assert.equal(chInfo.characters[0].name, '主角')
  assert.throws(() => store.updateCharacterState({ characterId: chInfo.id, location: '城内', expectedToken: 'stale-token' }), { code: 'ENTITY_CONFLICT' })
  const st1 = store.updateCharacterState({ characterId: chInfo.id, location: '城内', expectedAbsent: true })
  assert.throws(() => store.updateCharacterState({ characterId: chInfo.id, location: '山中', expectedAbsent: true }), { code: 'ENTITY_CONFLICT' })
  assert.equal(store.updateCharacterState({ characterId: chInfo.id, location: '山中', expectedToken: st1.token }).location, '山中')

  // buildContext: batch summaries, ordinal numbering, tail truncation, per-novel distilled style
  store.upsertChapterSummary({ chapterId: ch1.id, summary: '第一章摘要测试' })
  const novel2 = store.createNovel({ title: '另一本书' }).novel
  const author = store.createDistilledAuthor({ name: '风格甲' })
  store.saveDistilledVersion({ authorId: author.id, skillMarkdown: 'UNIQUE_STYLE_NOVEL_1' })
  store.bindDistilledAuthor({ novelId: novel.id, authorId: author.id })
  store.select({ novelId: novel.id, chapterId: ch1.id })

  const ctx1 = buildContext(store, { novelId: novel.id, chapterId: ch2.id })
  assert.ok(ctx1.includes('第1章《开篇》') && ctx1.includes('第一章摘要测试'))
  assert.ok(ctx1.includes('关键结尾在这里'), 'previous chapter should truncate from the tail')
  assert.ok(ctx1.includes('UNIQUE_STYLE_NOVEL_1'))

  const ctx2 = buildContext(store, { novelId: novel2.id, chapterId: null })
  assert.ok(!ctx2.includes('UNIQUE_STYLE_NOVEL_1'), 'style from novel 1 must not leak into novel 2')

  const contPrompt = buildPrompts({ mode: 'continue', context: '', content: 'HEAD' + 'x'.repeat(13000) + 'TAIL_MARKER', extra: '' })
  assert.ok(contPrompt.prompt.includes('TAIL_MARKER'), 'continue mode must preserve chapter tail')

  // 5. Parser: single-newline > 200k TXT, cleanText non-promo preservation, EPUB attr order & bad % escape
  const bigTxt = path.join(sandbox, 'big.txt')
  const line = '他打开手机看到两条广告提示，却没有理会。\n'
  fs.writeFileSync(bigTxt, line.repeat(12000), 'utf8')
  const parsedBig = await parseSourceFile(bigTxt, 'txt')
  assert.ok(parsedBig.text.includes('他打开手机看到两条广告提示'))
  assert.ok(parsedBig.sample.length > 1000, 'single-newline >200k txt must not yield empty sample')
  assert.ok(parsedBig.chapters >= 10)

  const epubPath = path.join(sandbox, 'sample.epub')
  const zip = zipSync({
    'META-INF/container.xml': strToU8('<?xml version="1.0"?><container><rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles></container>'),
    'OEBPS/content.opf': strToU8('<package><manifest><item href="ch1.xhtml#top" id="c1"/><item href="missing%ZZ.xhtml" id="c2"/></manifest><spine><itemref idref="c1"/><itemref idref="c2"/></spine></package>'),
    'OEBPS/ch1.xhtml': strToU8('<html><body><h1>序幕</h1><p>正文内容在这里。</p></body></html>'),
  })
  fs.writeFileSync(epubPath, zip)
  const parsedEpub = await parseSourceFile(epubPath, 'epub')
  assert.ok(parsedEpub.text.includes('序幕'))
  assert.ok(parsedEpub.text.includes('正文内容在这里。'))
  assert.ok(!parsedEpub.text.includes('第2章'), 'missing spine entry should not create phantom chapter')

  // distilledMaterial budget clipping when sample is near 200k
  const src = await store.addDistilledText({ authorId: author.id, filename: '长材料.txt', text: '甲'.repeat(200_000) })
  assert.ok(src)
  const mat = await store.distilledMaterial(author.id)
  assert.equal(mat.sources.length, 1, 'first near-limit source must be clipped instead of dropped')
  assert.ok(mat.material.length > 190_000)

  // Signature updates after local #bump() (no redundant rev bump on refreshRev)
  const revAfterSave = store.refreshRev()
  assert.equal(store.refreshRev(), revAfterSave)

  // restoreRevision keeps <= 50 revisions
  for (let i = 0; i < 55; i += 1) {
    store.addRevision({ chapterId: ch2.id, content: `rev-${i}`, reason: `r${i}` })
  }
  assert.ok(store.revisions(ch2.id).length <= 50)
  const r2 = store.revisions(ch2.id).at(-1)
  store.saveChapter({ chapterId: ch2.id, content: 'before-restore' })
  store.restoreRevision({ chapterId: ch2.id, revisionId: r2.id })
  assert.ok(store.revisions(ch2.id).length <= 50)

  console.log('PASS: optimizations-check (diff, typography, revision preview, BM25/search, parser, transactions, context isolation & tail truncation).')
} finally {
  for (const h of handles) h.dispose()
  assert.ok(path.resolve(sandbox).startsWith(path.resolve(os.tmpdir()) + path.sep))
  fs.rmSync(sandbox, { recursive: true, force: true })
}
