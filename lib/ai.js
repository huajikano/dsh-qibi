/**
 * 面板内 AI 生成。
 *
 * 走 DSH 自己的 `ctx.llm.stream()`，用当前默认模型（`agentDefaultModel`），
 * 因此不需要在插件里配置 Key，也不会读取起笔库里的加密密钥。
 *
 * 上下文按「作品 → 章节目录/摘要 → 细纲 → 人物 → 分卷 → 进度/伏笔 → 蒸馏 Skill → 前文」组装，
 * 全部做长度上限，避免把整本书塞进一次请求。
 */

/** 选区三件事：去 AI 味 / 润色 / 扩写。 */
export const SELECTION_MODES = {
  'deslop-selection': {
    label: '去AI味',
    prompt: '只输出这段选中文本按照 7 Gate 门禁系统去AI味精修后的替换内容，彻底清除套路词与工整腔调，不要解释、标题、引号或 Markdown 代码围栏；保持原剧情与人物口吻。',
    maxTokens: 3000,
  },
  'polish-selection': {
    label: '润色',
    prompt: '只输出这段选中文本的润色后替换内容，不要解释、标题、引号或 Markdown 代码围栏；保持原意、结构和人物口吻。',
    maxTokens: 3000,
  },
  'expand-selection': {
    label: '扩写',
    prompt: '只输出这段选中文本的扩写后替换内容，丰富细节、环境描写、心理活动或对话神态，不要解释、标题、引号或 Markdown 代码围栏；自然替换原段落。',
    maxTokens: 4000,
  },
}

/** 整章生成类动作。rewrite=true 表示输出整章，continue 表示只输出新增部分。 */
export const CHAPTER_MODES = {
  draft: {
    label: '细纲写章',
    prompt: '请深入结合全书已写各章节的前文剧情脉络与人物发展，紧扣本章细纲，创作本章完整正文。只输出正文，不要解释或标题。',
    rewrite: true,
    maxTokens: 8000,
  },
  continue: {
    label: '续写',
    prompt: '请紧密承接前文与本章已有正文，结合全书所有章节剧情与设定，自然续写（只需输出新增的续写内容）。',
    rewrite: false,
    maxTokens: 6000,
  },
  polish: {
    label: '润色全章',
    prompt: '请结合全书剧情与人物口吻，润色当前章节正文，输出润色后的完整全文。只输出正文，不要解释。',
    rewrite: true,
    maxTokens: 9000,
  },
  deslop: {
    label: '去AI味',
    prompt: '请严格执行 7 Gate 门禁系统，全面消除本章正文中的 AI 套路词与模板化痕迹，输出去AI味精修后的自然全文。只输出正文，不要解释。',
    rewrite: true,
    maxTokens: 9000,
  },
  expand: {
    label: '扩写全章',
    prompt: '请结合全书设定与前文伏笔，丰富细节与环境心理描写，扩写当前章节正文，输出扩写后的完整全文。只输出正文，不要解释。',
    rewrite: true,
    maxTokens: 9000,
  },
}

/** 分析类动作：只输出报告，不写正文。 */
export const REPORT_MODES = {
  review: {
    label: '审查',
    prompt: '请对当前章节进行资深主编与核心老读者双重视角的对抗式审查，给出毒点预警、结构节奏诊断与可执行修改示范。',
    maxTokens: 6000,
  },
  analyze: {
    label: '拆解',
    prompt: '请深度拆解当前文本的故事核、黄金三章抓人点、压抑与释放情绪曲线、金手指节奏与写作技巧。',
    maxTokens: 6000,
  },
  summary: {
    label: '摘要',
    prompt: '总结本章：用 200 字以内概括剧情，并列出关键事件与章末钩子。',
    maxTokens: 2000,
  },
  outline: {
    label: '后续细纲',
    prompt: '基于当前进度，为接下来的 3~5 章生成细纲建议，每章给出标题、核心事件与章末钩子。',
    maxTokens: 6000,
  },
  suggest: {
    label: '创作顾问',
    prompt: '以资深网文作者兼编辑的身份，基于以上全书设定、已写剧情与当前章节回答作者的创作问题，给出可执行的下一步建议。如果作者没有提出具体问题，就指出当前剧情最值得注意的三个问题与对应改法。只输出建议，不要写正文。',
    maxTokens: 4000,
    saveAsOutline: false,
  },
}

/** 截断工具（保留开头）。 */
function cut(text, max) {
  const value = typeof text === 'string' ? text : ''
  return value.length <= max ? value : `${value.slice(0, max)}…（已截断）`
}

/** 尾部截断工具（保留结尾，用于前一章与续写上下文）。 */
function cutTail(text, max) {
  const value = typeof text === 'string' ? text : ''
  return value.length <= max ? value : `…（前文已截断）\n${value.slice(-max)}`
}

/** 作者私密或尚未到达生效章号的条目，对当前章节的 AI 隐藏以防剧透。 */
function isVisibleAtChapter(item, chapterOrdinal) {
  if (!item || typeof item !== 'object') return false
  if (item.secret === true) return false
  const from = item.fromChapter == null || item.fromChapter === '' ? 0 : Number(item.fromChapter)
  if (Number.isFinite(from) && from > 0 && chapterOrdinal != null && from > chapterOrdinal) return false
  return true
}

/** 按当前章相关性置顶排序：正文/细纲/前文尾段提到过的设定优先进入有限预算。 */
function rankByRelevance(items, relevanceText, getKeywords) {
  if (!items.length || !relevanceText) return items
  const hay = relevanceText.toLowerCase()
  return items
    .map((item, idx) => {
      let score = 0
      for (const raw of getKeywords(item)) {
        const kw = String(raw ?? '').trim().toLowerCase()
        if (kw.length < 2) continue
        if (hay.includes(kw)) score += 10
      }
      if (item?.major === true) score += 1
      return { item, idx, score }
    })
    .sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
    .map(entry => entry.item)
}

function splitTerms(value) {
  return String(value ?? '').split(/[,，、;；\s/|]+/).map(s => s.trim()).filter(Boolean)
}

/**
 * 组装一次生成的上下文。
 * @param {import('./store.js').QibiStore} store 数据层。
 * @param {{ novelId:number, chapterId:number|null, extras?:object|null }} input 目标作品与章节。
 */
export function buildContext(store, input) {
  const novelId = Number(input.novelId)
  const chapterId = input.chapterId == null ? null : Number(input.chapterId)
  const extras = input.extras && typeof input.extras === 'object' ? input.extras : null
  const customLabels = extras?.customStateLabels && typeof extras.customStateLabels === 'object' ? extras.customStateLabels : {}
  const novels = store.novels()
  const novel = novels.find(row => row.id === novelId)
  if (!novel) throw new Error(`作品不存在：${novelId}`)
  const parts = []

  parts.push(`【作品】《${novel.title}》${novel.genre ? ` · ${novel.genre}` : ''}${novel.status ? ` · ${novel.status}` : ''}${novel.intro ? `\n简介：${cut(novel.intro, 800)}` : ''}`)

  const authorRules = typeof extras?.authorRules === 'string' ? extras.authorRules.trim() : ''
  if (authorRules) {
    parts.push(`【本书创作公约（作者自定义，最高优先级；与通用惯例冲突时一律以此为准）】\n${cut(authorRules, 6000)}`)
  }

  const chapters = store.chapters(novelId)
  const volumes = store.volumes(novelId)
  const targetIdx = chapters.length
    ? (chapterId == null ? chapters.length - 1 : Math.max(0, chapters.findIndex(ch => ch.id === chapterId)))
    : -1
  const chapterOrdinal = targetIdx >= 0 ? targetIdx + 1 : null
  const outlines = store.outline(novelId)
  const chapterOutline = chapterId == null ? null : outlines.find(row => row.chapterId === chapterId)
  const targetVol = targetIdx >= 0 && chapters[targetIdx]?.volumeId != null
    ? volumes.find(v => v.id === chapters[targetIdx].volumeId)
    : null
  let prevContentForMatch = ''
  if (chapterId != null && targetIdx > 0) {
    try { prevContentForMatch = store.chapter(chapters[targetIdx - 1].id).content.slice(-2500) } catch { /* ignore */ }
  }
  let currContentForMatch = ''
  if (chapterId != null) {
    try { currContentForMatch = store.chapter(chapterId).content.slice(-4000) } catch { /* ignore */ }
  }
  const relevanceText = [
    chapters[targetIdx]?.title ?? '',
    targetVol?.title ?? '',
    targetVol?.summary ?? '',
    chapterOutline?.title ?? '',
    chapterOutline?.content ?? '',
    currContentForMatch,
    prevContentForMatch,
  ].filter(Boolean).join('\n')

  if (chapters.length) {
    // 批量读取摘要，避免为每章读取全文并计算哈希。
    // 超长篇压缩策略（>35章）：早期已完结分卷折叠为卷级汇总，仅展开开篇锚点 + 当前卷/近20章摘要，避免 200-500 章上下文膨胀。
    const summaryMap = typeof store.chapterSummaries === 'function' ? store.chapterSummaries(novelId) : null
    const formatLine = (chapter, index, withSummary = true) => {
      const titleText = String(chapter.title ?? '').trim()
      const label = /^第[\d一二三四五六七八九十百千零〇两]+[章节回卷]/.test(titleText)
        ? `《${titleText}》`
        : `第${index + 1}章《${titleText}》`
      const bits = [label, `${chapter.wordCount}字`]
      if (withSummary) {
        const summary = summaryMap ? summaryMap.get(chapter.id) : store.chapterSummary(chapter.id)
        if (summary?.exists && summary.summary) bits.push(`摘要：${cut(summary.summary, 110)}`)
      }
      return `- ${bits.join(' · ')}`
    }
    const targetVolId = chapters[targetIdx]?.volumeId ?? null
    let lines = []
    if (chapters.length > 35 && volumes.length > 0) {
      // 按卷分组折叠早期分卷，保留开篇 3 章与当前卷/最近 20 章的完整细目。
      const keepStart = 3
      const keepRecentFrom = Math.max(keepStart, targetIdx - 19)
      const keepRecentTo = Math.min(chapters.length - 1, targetIdx + 2)
      const volBuckets = []
      let currentKey = null
      chapters.forEach((ch, idx) => {
        const key = ch.volumeId ?? 'none'
        if (key !== currentKey) {
          currentKey = key
          volBuckets.push({ volumeId: ch.volumeId, title: ch.volumeTitle || '未分卷', start: idx, end: idx, items: [] })
        }
        const bucket = volBuckets[volBuckets.length - 1]
        bucket.end = idx
        bucket.items.push({ ch, idx })
      })
      const volInfoMap = new Map(volumes.map(v => [v.id, v]))
      for (const bucket of volBuckets) {
        const isCurrentVol = bucket.volumeId != null && bucket.volumeId === targetVolId
        const overlapsKeep = bucket.end >= keepRecentFrom && bucket.start <= keepRecentTo
        const hasOpening = bucket.start < keepStart
        if (isCurrentVol || overlapsKeep) {
          for (const { ch, idx } of bucket.items) {
            const detailed = idx < keepStart || (idx >= keepRecentFrom && idx <= keepRecentTo)
            lines.push(formatLine(ch, idx, detailed))
          }
        } else {
          const totalWords = bucket.items.reduce((sum, x) => sum + Number(x.ch.wordCount ?? 0), 0)
          const vMeta = bucket.volumeId != null ? volInfoMap.get(bucket.volumeId) : null
          const vDesc = vMeta?.summary ? `：${cut(vMeta.summary, 110)}` : ''
          lines.push(`- [已完结卷] ${bucket.title}（第${bucket.start + 1}–${bucket.end + 1}章，${totalWords.toLocaleString()}字）${vDesc}`)
          if (hasOpening) {
            for (const { ch, idx } of bucket.items.filter(x => x.idx < keepStart)) {
              lines.push(`  ${formatLine(ch, idx, true)}`)
            }
          }
        }
      }
    } else if (chapters.length > 40) {
      const head = chapters.slice(0, 5).map((ch, idx) => formatLine(ch, idx, true))
      const recentStart = Math.max(5, targetIdx - 19)
      const tail = chapters.slice(recentStart).map((ch, idx) => formatLine(ch, recentStart + idx, true))
      lines = [
        ...head,
        ...(recentStart > 5 ? [`- ……（中间省略 ${recentStart - 5} 章，共 ${chapters.length} 章）……`] : []),
        ...tail,
      ]
    } else {
      lines = chapters.map((ch, idx) => formatLine(ch, idx, true))
    }
    parts.push(`【全书章节目录（共 ${chapters.length} 章）】\n${lines.join('\n')}`)
  }

  const masterOutline = outlines.filter(row => row.chapterId === null)
  if (masterOutline.length) {
    parts.push(`【作品总纲】\n${masterOutline.map(row => `${row.title ? `${row.title}\n` : ''}${cut(row.content, 2000)}`).join('\n---\n')}`)
  }
  if (chapterOutline) {
    parts.push(`【本章细纲】${chapterOutline.title ? `\n${chapterOutline.title}` : ''}\n${cut(chapterOutline.content, 3000)}`)
  } else if (chapterId != null) {
    parts.push('【本章细纲】这一章还没有填写细纲。请严格依据作品总纲、各章摘要、人物设定、创作进度与伏笔、前一章正文自然推进；不要引入没有铺垫的新设定、新人物或新能力，也不要提前使用后文才会揭示的信息。')
  }

  const characters = rankByRelevance(
    store.characters(novelId),
    relevanceText,
    ch => [ch.name, ...splitTerms(ch.alias)],
  )
  if (characters.length) {
    const lines = characters.slice(0, 40).map(character => {
      const bits = [character.name]
      if (character.role) bits.push(character.role)
      if (character.alias) bits.push(`别名 ${character.alias}`)
      const detail = [
        character.gender ? `性别：${character.gender}` : '',
        character.personality ? `性格：${character.personality}` : '',
        character.appearance ? `外貌：${character.appearance}` : '',
        character.background ? `背景：${character.background}` : '',
        character.location ? `${customLabels.location || '位置'}：${character.location}` : '',
        character.realm ? `${customLabels.realm || '境界/阶段'}：${character.realm}` : '',
        character.inventory ? `${customLabels.inventory || '物件'}：${character.inventory}` : '',
        character.statusEffects ? `${customLabels.statusEffects || '状态'}：${character.statusEffects}` : '',
        character.recentEvents ? `${customLabels.recentEvents || '近期事件'}：${character.recentEvents}` : '',
        character.keyRelationships ? `${customLabels.keyRelationships || '关系'}：${character.keyRelationships}` : '',
        character.notes ? `${customLabels.notes || '备注'}：${character.notes}` : '',
      ].filter(Boolean).join('；')
      return `- ${bits.join(' · ')}${detail ? ` —— ${cut(detail, 360)}` : ''}`
    })
    parts.push(`【人物设定】\n${lines.join('\n')}`)
  }

  if (volumes.length) {
    parts.push(`【分卷】\n${volumes.map(volume => `- ${volume.title}${volume.summary ? `：${cut(volume.summary, 300)}` : ''}${volume.coreConflict ? `（核心冲突：${cut(volume.coreConflict, 120)}）` : ''}`).join('\n')}`)
  }

  const writerState = store.writerState(novelId)
  if (writerState.exists) {
    const bits = []
    if (writerState.progress && writerState.progress.trim()) bits.push(`- 写作进度：${cut(writerState.progress.trim(), 1500)}`)
    if (writerState.foreshadowing && writerState.foreshadowing.trim() && writerState.foreshadowing !== '[]') {
      bits.push(`- 伏笔账本：${cut(writerState.foreshadowing.trim(), 2000)}`)
    }
    if (bits.length) parts.push(`【创作进度与伏笔】\n${bits.join('\n')}`)
  }

  if (Array.isArray(extras?.factions) && extras.factions.length) {
    const visibleFactions = rankByRelevance(
      extras.factions.filter(item => isVisibleAtChapter(item, chapterOrdinal)),
      relevanceText,
      f => [f.name, f.leader, ...splitTerms(f.territory), ...splitTerms(f.members)],
    )
    const lines = []
    let budget = 2500
    for (const f of visibleFactions.slice(0, 30)) {
      const bits = [
        f.stance ? `定位：${f.stance}` : '',
        f.leader ? `首领：${f.leader}` : '',
        f.territory ? `地盘：${f.territory}` : '',
        f.members ? `成员：${cut(f.members, 80)}` : '',
        f.relations ? `关系：${cut(f.relations, 100)}` : '',
        f.note ? cut(f.note, 120) : '',
      ].filter(Boolean).join(' · ')
      const line = `- ${f.name}${bits ? ` —— ${bits}` : ''}`
      if (lines.length && budget - line.length < 0) break
      lines.push(line)
      budget -= line.length + 1
    }
    if (lines.length) parts.push(`【势力格局】\n${lines.join('\n')}`)
  }

  if (Array.isArray(extras?.locations) && extras.locations.length) {
    const visibleLocs = rankByRelevance(
      extras.locations.filter(item => isVisibleAtChapter(item, chapterOrdinal)),
      relevanceText,
      loc => [loc.name, loc.region, loc.faction, ...splitTerms(loc.neighbors)],
    )
    const lines = []
    let budget = 2500
    for (const loc of visibleLocs.slice(0, 40)) {
      const bits = [
        loc.direction ? `方位：${loc.direction}` : '',
        loc.faction ? `控制：${loc.faction}` : '',
        loc.neighbors ? `连通：${loc.neighbors}` : '',
        loc.feature ? cut(loc.feature, 120) : '',
      ].filter(Boolean).join(' · ')
      const line = `- [${loc.region || '区域'}] ${loc.name}${bits ? ` —— ${bits}` : ''}`
      if (lines.length && budget - line.length < 0) break
      lines.push(line)
      budget -= line.length + 1
    }
    if (lines.length) parts.push(`【地图与地理布局】\n${lines.join('\n')}`)
  }

  if (Array.isArray(extras?.codex) && extras.codex.length) {
    const visibleCodex = rankByRelevance(
      extras.codex.filter(item => isVisibleAtChapter(item, chapterOrdinal)),
      relevanceText,
      item => [item.title, item.category, ...splitTerms(item.aliases)],
    )
    const lines = []
    let budget = 3500
    for (const item of visibleCodex.slice(0, 30)) {
      const line = `- [${item.category || '设定'}] ${item.title}${item.aliases ? `（${item.aliases}）` : ''}：${cut(String(item.content ?? ''), 240)}`
      if (lines.length && budget - line.length < 0) break
      lines.push(line)
      budget -= line.length + 1
    }
    if (lines.length) parts.push(`【设定集（书房）】\n${lines.join('\n')}`)
  }

  if (Array.isArray(extras?.relationships) && extras.relationships.length) {
    const visibleRels = rankByRelevance(
      extras.relationships.filter(item => isVisibleAtChapter(item, chapterOrdinal)),
      relevanceText,
      rel => [rel.fromName, rel.toName],
    )
    const lines = []
    let budget = 2000
    for (const rel of visibleRels.slice(0, 30)) {
      const calls = [
        rel.callFromTo ? `${rel.fromName}称${rel.toName}「${rel.callFromTo}」` : '',
        rel.callToFrom ? `${rel.toName}称${rel.fromName}「${rel.callToFrom}」` : '',
      ].filter(Boolean).join('；')
      const line = `- ${rel.fromName} ⇄ ${rel.toName}${rel.stage ? `（${rel.stage}）` : ''}${calls ? `：${calls}` : ''}${rel.note ? ` · ${cut(rel.note, 120)}` : ''}`
      if (lines.length && budget - line.length < 0) break
      lines.push(line)
      budget -= line.length + 1
    }
    if (lines.length) parts.push(`【人物关系与双向称呼】\n${lines.join('\n')}`)
  }

  if (Array.isArray(extras?.timeline) && extras.timeline.length) {
    // 先过滤作者私密与未到达生效章号的事件，再按「重大事件优先 + 相关性」纳入预算。
    const visibleEvents = extras.timeline.filter(item => isVisibleAtChapter(item, chapterOrdinal))
    const majors = rankByRelevance(
      visibleEvents.filter(item => item?.major === true),
      relevanceText,
      item => [item.title, item.strand, item.dateLabel],
    )
    const normals = visibleEvents.filter(item => item?.major !== true).slice(-18)
    const merged = [...majors, ...normals].slice(0, 35)
    const lines = []
    let budget = 2200
    for (const item of merged) {
      const tag = item.major ? '[重大事件]' : ''
      const strand = item.strand ? `[${item.strand}]` : ''
      const line = `- ${tag}${strand}${tag || strand ? ' ' : ''}${item.dateLabel || ''} ${item.title}${item.detail ? `：${cut(item.detail, 120)}` : ''}`
      if (lines.length && budget - line.length < 0) break
      lines.push(line)
      budget -= line.length + 1
    }
    if (lines.length) parts.push(`【重大事件与多支线年表】\n${lines.join('\n')}`)
  }

  const style = store.distilledStyleLine(novelId)
  if (style) parts.push(style)

  if (chapterId != null) {
    const index = chapters.findIndex(row => row.id === chapterId)
    const previous = index > 0 ? chapters[index - 1] : null
    if (previous) {
      const content = store.chapter(previous.id).content
      if (content.trim()) parts.push(`【前一章正文结尾】第${index}章《${previous.title}》\n${cutTail(content, 6000)}`)
    }
  }

  return parts.join('\n\n')
}

/**
 * 解析要用的模型：config 覆盖优先，否则用 DSH 当前默认模型。
 * @param {import('@deepseek-ai/cordis').Context} ctx 宿主上下文。
 * @param {Record<string, unknown>} config 插件 config。
 */
export function resolveModel(ctx, config) {
  const provider = typeof config.aiProvider === 'string' && config.aiProvider.trim() ? config.aiProvider.trim() : null
  const model = typeof config.aiModel === 'string' && config.aiModel.trim() ? config.aiModel.trim() : null
  if (provider && model) {
    return { provider, model, reasoningEffort: typeof config.aiReasoningEffort === 'string' ? config.aiReasoningEffort : undefined }
  }
  const defaults = ctx.get('agentDefaultModel')
  if (defaults && typeof defaults.currentSelection === 'function') {
    const current = defaults.currentSelection()
    if (current?.provider && current?.model) return current
  }
  return null
}

/** Read exact adapter-owned reasoning metadata without making a generation request. */
export async function getReasoningInfo(llm, selection, signal) {
  const base = {
    known: false,
    supported: false,
    efforts: [],
    selectedEffort: typeof selection?.reasoningEffort === 'string' ? selection.reasoningEffort : null,
    defaultEffort: null,
  }
  if (!selection || typeof llm?.resolveModelInfo !== 'function') return base
  try {
    const model = await llm.resolveModelInfo(selection.provider, selection.model, signal)
    const seen = new Set()
    const efforts = []
    for (const row of model?.reasoning?.efforts ?? []) {
      if (typeof row?.id !== 'string' || !row.id || seen.has(row.id)) continue
      seen.add(row.id)
      const effort = { id: row.id, name: typeof row.name === 'string' && row.name ? row.name : row.id }
      if (typeof row.description === 'string') effort.description = row.description
      efforts.push(effort)
    }
    return {
      ...base,
      known: true,
      supported: efforts.length > 0,
      efforts,
      defaultEffort: typeof model.reasoning?.defaultEffort === 'string' ? model.reasoning.defaultEffort : null,
    }
  } catch (error) {
    if (signal?.aborted) throw error
    // A missing capability lookup must not disable the pre-existing default generation path.
    return base
  }
}

/**
 * 流式生成一段文本。
 * @param {object} input
 * @param {{ provider:string, model:string, reasoningEffort?:string }} input.selection 模型选择。
 * @param {object} input.llm 宿主 llm 服务。
 * @param {string} input.system 系统提示。
 * @param {string} input.prompt 用户提示。
 * @param {number} [input.maxTokens] 输出上限。
 * @param {AbortSignal} [input.signal] 取消信号。
 */
export async function* streamText({ selection, llm, system, prompt, maxTokens, signal, requireStop = false }) {
  const options = {
    provider: selection.provider,
    model: selection.model,
    system,
    messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }],
    maxTokens,
    signal,
  }
  if (selection.reasoningEffort) options.reasoningEffort = selection.reasoningEffort
  for await (const chunk of llm.stream(options)) {
    if (chunk.type === 'text-delta') {
      if (chunk.text) yield chunk.text
      continue
    }
    if (chunk.type === 'finish') {
      const reason = chunk.reason
      if (reason?.kind === 'max-tokens') {
        // 输出被长度上限截断：不能当成正常完成，否则半截正文会被写回章节。
        const error = new Error('模型输出达到长度上限，内容没有写完。')
        error.code = 'MAX_TOKENS'
        throw error
      }
      if (reason?.kind === 'error' || reason?.kind === 'aborted') {
        const failure = reason.failure ?? {}
        const error = new Error(failure.message || (reason.kind === 'aborted' ? '生成已取消' : '模型调用失败'))
        error.code = failure.code || (reason.kind === 'aborted' ? 'ABORTED' : 'LLM_ERROR')
        throw error
      }
      if (reason?.kind === 'content-filter') {
        const error = new Error('模型输出被安全策略中止，内容不完整。')
        error.code = 'INCOMPLETE_STREAM'
        throw error
      }
      if (requireStop && reason?.kind !== 'stop') {
        const error = new Error('模型未正常结束，不能保存连续性资料。')
        error.code = 'INCOMPLETE_STREAM'
        throw error
      }
      return
    }
  }
  const error = new Error('模型响应未完整结束，请重新生成；当前内容仅可预览。')
  error.code = 'INCOMPLETE_STREAM'
  throw error
}

const GENRE_REVIEW_PROMPTS = {
  freeform: '请作为尊重原创作者独特美学与想象力的文学编辑审读本章：不套用网文或固定类型模板，也不要机械建议“加爽点/留钩子/更克制”。重点只看：1）作品自身建立的规则、意象与内在逻辑是否自洽；2）人物声音是否成立；3）哪些地方的表达可能偏离了作者想传达的味道；并给出保留原作棱角的参考思路。',
  romance: '请以资深言情编辑与读者双重视角审查本章：重点检查人设是否 OOC、对话是否贴合性格、情感推进是否自然（避免尴尬/油腻/工业糖精或降智）、互动张力与潜台词是否到位，并给出可执行改法。',
  historical: '请以古风/群像小说编辑视角审查本章：重点检查称谓礼仪与时代氛围、人物口吻与立场一致性、群像戏份与博弈逻辑、伏笔铺垫与语言克制度，并给出可执行改法。',
  mystery: '请以悬疑推理编辑视角审查本章：重点检查线索公平性与逻辑闭环、信息释放节奏、嫌疑人动机合理性、氛围张力与章末钩子，并给出可执行改法。',
  literary: '请以文学编辑视角审查本章：重点检查意象与氛围感、句子韵律、描写是否堆砌形容词、人物内心层次与潜台词、叙事留白与结构节奏，并给出可执行改法。',
  xianxia: '请对当前章节进行资深主编与核心老读者双重视角的对抗式审查，重点检查战力/境界/设定自洽性、爽点与冲突节奏、毒点预警，并给出可执行修改示范。',
}

const GENRE_ANALYZE_PROMPTS = {
  freeform: '请不预设三幕剧或黄金三章等常规模板，直接从这段文字自身生长出的结构、意象、声音、留白、反常规之处与内在张力出发进行拆解，并指出它最独特、最值得继续放大的地方。',
  romance: '请拆解本章的情感推进曲线、双向拉扯点、人物魅力高光、对话潜台词、氛围营造与写作技巧。',
  historical: '请拆解本章的群像视角切换、权谋/情感张力、时代质感、信息密度与章法结构。',
  mystery: '请拆解本章的谜面布置、线索隐藏方式、误导设计、情绪压迫曲线与伏笔节奏。',
  literary: '请拆解本章的主题呼应、叙事视角、意象系统、语言质地、留白与情绪余韵。',
  xianxia: '请深度拆解当前文本的故事核、黄金三章抓人点、压抑与释放情绪曲线、金手指节奏与写作技巧。',
}

const GENRE_SUGGEST_PROMPTS = {
  freeform: '请以开放、尊重高自由度原创的写作搭档身份回答作者的问题。不强推主流商业套路，如果作者没有提出具体问题，就给出 3 个彼此迥异、甚至不按常理出牌的后续走向或视角实验，并说明各自的质感与可能风险。只输出建议，不要写正文。',
}

const FREEFORM_DESLOP_CHAPTER = '请只清理明显像 AI 生成的空洞总结和机械衔接，严格保留作者故意使用的重复、长句、奇特比喻、急促标点、跳跃节奏与独特语感；不要把有个性的文字磨平。输出修订后的全文，不要解释。'
const FREEFORM_DESLOP_SELECTION = '只输出替换后的选中文本，不要解释、标题或代码围栏。只去除空洞的 AI 模板腔与机械连接词，严格保留作者独有的语感、意象、重复或反常规句式，不要把文字改平。'

const REWRITE_CHAR_LIMIT = 12_000

/** 格式化作者自定义创作公约，置于最高优先级。 */
function formatAuthorRules(authorRules) {
  const clean = typeof authorRules === 'string' ? authorRules.trim() : ''
  if (!clean) return ''
  return `【本书创作公约（作者自定义，最高优先级；与任何通用惯例冲突时一律以此为准）】\n${cut(clean, 6000)}`
}

/** 按动作组装 system 与 user 提示（支持题材视角、无模板自由原创模式、创作公约与对话式追问微调）。 */
export function buildPrompts({ mode, context, content, extra, genreProfile = 'general', refineFrom = '', authorRules = '' }) {
  const selectionMode = SELECTION_MODES[mode]
  const chapterMode = CHAPTER_MODES[mode]
  const reportMode = REPORT_MODES[mode]
  const isFreeform = genreProfile === 'freeform'
  const rulesBlock = formatAuthorRules(authorRules)
  const rulesSystemSuffix = rulesBlock ? ' 如果用户提供了【本书创作公约】，必须无条件优先遵循其中的美学、规则与禁忌。' : ''

  if (mode === 'refine') {
    if (!String(refineFrom ?? '').trim()) throw new Error('缺少需要微调的上一版草稿')
    const user = [
      rulesBlock,
      '请根据【微调要求】，在【上一版草稿】的基础上做克制、精准的修订。保留未要求修改的精彩句子和人物口吻，只输出修订后的完整结果，不要解释。',
      extra ? `\n【微调要求】\n${cut(extra, 2000)}` : '',
      `\n【作品与剧情上下文】\n${context}`,
      `\n【上一版草稿】\n${cut(String(refineFrom), REWRITE_CHAR_LIMIT)}`,
    ].filter(Boolean).join('\n')
    return {
      system: `你是尊重作者原稿灵气的中文小说编辑助手。只做用户要求的局部调整，不破坏原本的语感与对话。${rulesSystemSuffix}`,
      prompt: user,
      maxTokens: 9000,
      rewrite: true,
    }
  }

  if (selectionMode) {
    const instruction = isFreeform && mode === 'deslop-selection' ? FREEFORM_DESLOP_SELECTION : selectionMode.prompt
    const user = [
      rulesBlock,
      instruction,
      extra ? `\n【补充要求】\n${cut(extra, 2000)}` : '',
      `\n【作品与剧情上下文】\n${context}`,
      `\n【选中文本】\n${content}`,
    ].filter(Boolean).join('\n')
    const system = isFreeform
      ? `你是尊重原创作者独特声音与想象力的写作搭档，不套用固定小说模板，也不把奇特表达改平；只输出可直接替换原文的正文，不解释。${rulesSystemSuffix}`
      : `你是严谨的中文小说编辑助手，只输出可直接替换原文的正文，不解释、不加标题或代码围栏。${rulesSystemSuffix}`
    return {
      system,
      prompt: user,
      maxTokens: selectionMode.maxTokens,
      rewrite: false,
    }
  }

  if (chapterMode) {
    const body = typeof content === 'string' && content ? content : '（本章还没有正文）'
    // 整章改写模式严禁静默截断正文：否则写回时会把后半章丢掉。
    if (mode !== 'continue' && mode !== 'draft' && typeof content === 'string' && content.length > REWRITE_CHAR_LIMIT) {
      const error = new Error(`本章正文超过 ${REWRITE_CHAR_LIMIT} 字，整章改写会截断后半章；请先在正文中选中一段使用选区润色/去AI味/扩写。`)
      error.code = 'CONTENT_TOO_LONG'
      throw error
    }
    const chapterText = mode === 'continue'
      ? cutTail(body, REWRITE_CHAR_LIMIT)
      : cut(body, REWRITE_CHAR_LIMIT)
    const instruction = isFreeform && mode === 'deslop'
      ? FREEFORM_DESLOP_CHAPTER
      : isFreeform && mode === 'draft'
        ? '请严格尊重作品自身的气质、规则与前文脉络，结合本章细纲（如有）创作本章完整正文，不要强行套用固定爽点或模板。只输出正文，不要解释或标题。'
        : isFreeform && mode === 'continue'
          ? '请紧贴前文独特的声音、节奏与内部逻辑自然续写（只输出新增的续写内容），不要把故事强行拉回常规套路。'
          : chapterMode.prompt
    const user = [
      rulesBlock,
      instruction,
      extra ? `\n【补充要求】\n${cut(extra, 2000)}` : '',
      `\n【作品与剧情上下文】\n${context}`,
      `\n【当前章节正文】\n${chapterText}`,
    ].filter(Boolean).join('\n')
    const system = isFreeform
      ? `你是尊重高自由度原创作者声音、节奏与想象力的中文写作搭档。不要套用固定类型模板或网文公式；只输出正文。${rulesSystemSuffix}`
      : `你是资深中文小说写手，严格遵循提供的设定、人物与既有文风；只输出正文。${rulesSystemSuffix}`
    return {
      system,
      prompt: user,
      maxTokens: chapterMode.maxTokens,
      rewrite: chapterMode.rewrite,
    }
  }

  if (reportMode) {
    let instruction = reportMode.prompt
    if (mode === 'review' && GENRE_REVIEW_PROMPTS[genreProfile]) instruction = GENRE_REVIEW_PROMPTS[genreProfile]
    if (mode === 'analyze' && GENRE_ANALYZE_PROMPTS[genreProfile]) instruction = GENRE_ANALYZE_PROMPTS[genreProfile]
    if (mode === 'suggest' && GENRE_SUGGEST_PROMPTS[genreProfile]) instruction = GENRE_SUGGEST_PROMPTS[genreProfile]
    const user = [
      rulesBlock,
      instruction,
      extra ? `\n【补充要求】\n${cut(extra, 2000)}` : '',
      `\n【作品与剧情上下文】\n${context}`,
      `\n【当前章节正文】\n${cut(content || '（本章还没有正文）', REWRITE_CHAR_LIMIT)}`,
    ].filter(Boolean).join('\n')
    const system = isFreeform
      ? `你是开放、敏锐、不预设模板的原创文学编辑与思维搭档。把作者当作有独立美学的创作者，不强推套路。${rulesSystemSuffix}`
      : `你是资深小说编辑与写作教练，输出结构清晰的分析报告，假设作者是内行。${rulesSystemSuffix}`
    return {
      system,
      prompt: user,
      maxTokens: reportMode.maxTokens,
      rewrite: false,
      report: true,
    }
  }

  throw new Error(`未知的 AI 模式：${String(mode)}`)
}

/** 可供面板展示的模式清单。 */
export function listModes() {
  const rows = []
  for (const [id, item] of Object.entries(SELECTION_MODES)) rows.push({ id, label: item.label, group: 'selection' })
  for (const [id, item] of Object.entries(CHAPTER_MODES)) rows.push({ id, label: item.label, group: 'chapter', rewrite: item.rewrite })
  for (const [id, item] of Object.entries(REPORT_MODES)) {
    rows.push({ id, label: item.label, group: 'report', saveAsOutline: item.saveAsOutline !== false })
  }
  return rows
}
