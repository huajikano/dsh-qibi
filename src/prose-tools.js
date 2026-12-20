/**
 * Pure local prose utilities (no network or LLM calls):
 * - Chinese smart quote conversion (skips fenced code blocks)
 * - Prose health check (cliché / AI-tone words, punctuation density, repeated openers, 的/得/地 hints)
 * - Diff hunk grouping and selective hunk merging for hunk-by-hunk AI review
 */

export const CLICHE_PHRASES = Object.freeze([
  '微微一笑',
  '嘴角勾起',
  '嘴角微微上扬',
  '眼神一冷',
  '眸光一闪',
  '瞳孔微缩',
  '倒吸一口凉气',
  '空气仿佛凝固',
  '这一刻',
  '不由得',
  '不禁',
  '忽然',
  '仿佛',
  '似乎',
  '缓缓',
  '淡淡地说',
  '沉声道',
  '冷笑一声',
  '心中一凛',
  '内心五味杂陈',
  '宛如',
  '某种意义上',
  '毫无疑问',
  '显而易见',
  '与此同时',
  '深吸一口气',
  '目光复杂',
  '如遭雷击',
])

const DE_CHECK_RULES = [
  { id: 'de_verb', pattern: /([\u4e00-\u9fa5]{1,2})的(说|笑|哭|走|跑|看|想|听|坐|站|睡|点头|摇头|转身|离开)/g, label: '疑似“地”写作“的”' },
  { id: 'de_degree', pattern: /(跑|笑|哭|写|看|说|走|吃|睡|痛|冷|热|快|慢|急|吓)的(很|极|慌|不行|要命|不得了|发抖|发白)/g, label: '疑似“得”写作“的”' },
  { id: 'di_noun', pattern: /([\u4e00-\u9fa5]{1,2})地(东西|事情|时候|地方|日子|声音|眼神|表情)/g, label: '疑似“的”写作“地”' },
]

/**
 * Convert straight ASCII quotes to paired Chinese curly quotes (“” / ‘’),
 * skipping Markdown fenced code blocks.
 */
export function convertQuotes(text) {
  const input = String(text ?? '')
  if (!input) return ''
  const parts = input.split(/(```[\s\S]*?```)/g)
  let doubleOpen = true
  let singleOpen = true
  return parts.map((chunk, idx) => {
    if (idx % 2 === 1) return chunk
    let out = ''
    for (let i = 0; i < chunk.length; i += 1) {
      const ch = chunk[i]
      if (ch === '\n') {
        // Reset per-paragraph if a paragraph left a quote unclosed only? Better keep balanced across dialogue.
        out += ch
        continue
      }
      if (ch === '"') {
        out += doubleOpen ? '“' : '”'
        doubleOpen = !doubleOpen
        continue
      }
      if (ch === "'") {
        const prev = chunk[i - 1] ?? ''
        const next = chunk[i + 1] ?? ''
        // Preserve English contractions like don't / it's
        if (/[A-Za-z]/.test(prev) && /[A-Za-z]/.test(next)) {
          out += ch
        } else {
          out += singleOpen ? '‘' : '’'
          singleOpen = !singleOpen
        }
        continue
      }
      out += ch
    }
    return out
  }).join('')
}

/**
 * Run a fast local style observation scan on chapter text.
 * Supports a per-novel whitelist so deliberate repetition or signature words are never flagged.
 */
export function analyzeProseHealth(text, options = {}) {
  const raw = String(text ?? '')
  const trimmed = raw.trim()
  const whitelist = new Set(
    (Array.isArray(options?.whitelist) ? options.whitelist : [])
      .map(item => String(item ?? '').trim())
      .filter(Boolean),
  )
  const characterPrefixes = new Set(
    (Array.isArray(options?.characterNames) ? options.characterNames : [])
      .map(item => String(item ?? '').trim())
      .filter(name => name.length >= 2)
      .map(name => name.slice(0, 2)),
  )
  const neutral = options?.neutral === true
  if (!trimmed) {
    return {
      totalChars: 0,
      sentences: 0,
      avgSentenceLen: 0,
      dialogueRatio: 0,
      cliches: [],
      deHints: [],
      punctuation: { bangs: 0, ellipses: 0, dashes: 0, straightQuotes: 0 },
      repeatedOpeners: [],
      characterOpeners: [],
      score: neutral ? null : 100,
    }
  }

  const nonSpace = trimmed.replace(/\s+/g, '')
  const totalChars = nonSpace.length

  // Cliché counts (skipping author-whitelisted signature phrases)
  const cliches = []
  let totalClicheHits = 0
  for (const phrase of CLICHE_PHRASES) {
    if (whitelist.has(phrase)) continue
    let count = 0
    let at = raw.indexOf(phrase)
    while (at !== -1) {
      count += 1
      at = raw.indexOf(phrase, at + phrase.length)
    }
    if (count > 0) {
      cliches.push({ phrase, count })
      totalClicheHits += count
    }
  }
  cliches.sort((a, b) => b.count - a.count)

  // 的/得/地 quick hints (capped, skipping whitelisted phrases)
  const deHints = []
  for (const rule of DE_CHECK_RULES) {
    rule.pattern.lastIndex = 0
    let match
    while ((match = rule.pattern.exec(raw)) !== null && deHints.length < 18) {
      if (whitelist.has(match[0])) continue
      deHints.push({ text: match[0], index: match.index, label: rule.label })
    }
  }

  // Punctuation density
  const bangs = (raw.match(/[！!]/g) ?? []).length
  const ellipses = (raw.match(/……|\.{3,}/g) ?? []).length
  const dashes = (raw.match(/——|--/g) ?? []).length
  const straightQuotes = (raw.match(/["']/g) ?? []).length

  // Dialogue ratio
  let dialogueChars = 0
  const quoteMatches = raw.match(/“[^”]*”|"[^"]*"/g) ?? []
  for (const q of quoteMatches) dialogueChars += q.replace(/\s+/g, '').length
  const dialogueRatio = totalChars > 0 ? Math.min(100, Math.round((dialogueChars / totalChars) * 100)) : 0

  // Sentence length stats
  const sentences = raw
    .split(/[。！？!?…\n]+/)
    .map(s => s.trim())
    .filter(s => s.length >= 2)
  const avgSentenceLen = sentences.length
    ? Math.round(sentences.reduce((sum, s) => sum + s.replace(/\s+/g, '').length, 0) / sentences.length)
    : 0

  // Repeated paragraph openers (first 2 non-space chars, skipping whitelisted & character names)
  const openerCounts = new Map()
  const charOpenerCounts = new Map()
  for (const para of raw.split(/\r?\n+/)) {
    const p = para.trim()
    if (p.length < 6) continue
    const head = p.slice(0, 2)
    if (whitelist.has(head)) continue
    if (characterPrefixes.has(head)) {
      charOpenerCounts.set(head, (charOpenerCounts.get(head) ?? 0) + 1)
      continue
    }
    openerCounts.set(head, (openerCounts.get(head) ?? 0) + 1)
  }
  const repeatedOpeners = [...openerCounts.entries()]
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([opener, count]) => ({ opener, count }))
  const characterOpeners = [...charOpenerCounts.entries()]
    .filter(([, count]) => count >= 3)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([opener, count]) => ({ opener, count }))

  // Gentle composite score only when not in neutral/freeform observation mode
  let score = null
  if (!neutral) {
    const densityPenalty = totalChars > 0 ? Math.min(35, Math.round((totalClicheHits / Math.max(1, totalChars / 1000)) * 4.5)) : 0
    const dePenalty = Math.min(15, deHints.length * 2)
    const bangPenalty = totalChars > 300 && bangs / (totalChars / 1000) > 12 ? 8 : 0
    const quotePenalty = straightQuotes > 0 ? 5 : 0
    const openerPenalty = Math.min(10, repeatedOpeners.length * 3)
    score = Math.max(40, 100 - densityPenalty - dePenalty - bangPenalty - quotePenalty - openerPenalty)
  }

  return {
    totalChars,
    sentences: sentences.length,
    avgSentenceLen,
    dialogueRatio,
    cliches,
    deHints,
    punctuation: { bangs, ellipses, dashes, straightQuotes },
    repeatedOpeners,
    characterOpeners,
    score,
  }
}

/**
 * Group consecutive non-equal diff ops into numbered hunks so users can
 * accept or reject each AI change independently.
 */
export function groupDiffHunks(ops) {
  const hunks = []
  let current = null
  ops.forEach((op, index) => {
    if (op.type === 'equal') {
      if (current) {
        hunks.push(current)
        current = null
      }
      return
    }
    if (!current) {
      current = { id: hunks.length, start: index, end: index, ops: [] }
    }
    current.end = index
    current.ops.push({ ...op, opIndex: index })
  })
  if (current) hunks.push(current)
  return hunks
}

/**
 * Rebuild merged text from line diff ops where only hunks in `acceptedIds`
 * apply their additions/removals; rejected hunks keep the original lines.
 */
export function mergeSelectedHunks(ops, acceptedIds) {
  const hunks = groupDiffHunks(ops)
  const opToHunk = new Map()
  for (const hunk of hunks) {
    for (let i = hunk.start; i <= hunk.end; i += 1) opToHunk.set(i, hunk.id)
  }
  const out = []
  ops.forEach((op, index) => {
    if (op.type === 'equal') {
      out.push(op.text)
      return
    }
    const hunkId = opToHunk.get(index)
    const accept = acceptedIds instanceof Set ? acceptedIds.has(hunkId) : true
    if (accept) {
      if (op.type === 'add') out.push(op.text)
    } else if (op.type === 'remove') {
      out.push(op.text)
    }
  })
  return out.join('\n')
}
