import React, { useEffect, useMemo, useState } from 'react'
import { IconPlus, IconTrash, IconCheck, IconClose, IconDownload } from './icons.jsx'
import { GENRE_PROFILE_OPTIONS, detectGenreSuggestion, moodById } from './genre-profiles.js'
import { analyzeProseHealth } from './prose-tools.js'

const RULE_STARTERS = [
  '允许长独白、意识流与刻意重复句，不要把节奏改平。',
  '本书不使用黄金三章或爽点套路，请优先尊重自身情绪与结构。',
  '时间线可能是非线性 / 多维度的，不要强行按顺序纠偏。',
  'AI 只负责帮我检查自洽性和提供发散方向，不要替我把话说白。',
]

const STATE_LABEL_KEYS = [
  ['location', '当前位置 / 空间'],
  ['realm', '状态 / 阶段 / 身份'],
  ['inventory', '道具 / 信物 / 媒介'],
  ['statusEffects', '处境 / 身心变化'],
  ['recentEvents', '近期经历'],
  ['keyRelationships', '关系 / 称呼'],
  ['notes', '自由备注'],
]

const DEFAULT_CODEX_CATEGORIES = ['设定', '地点', '组织', '物品', '称谓礼仪', '规则', '风俗', '梦层 / 维度', '概念']

const FallbackCopyIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5.2" y="5.2" width="7.8" height="8.2" rx="1.4" />
    <path d="M3 10.5V3.6a1.4 1.4 0 0 1 1.4-1.4h6.4" />
  </svg>
)

const makeId = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

function todayKey(offsetDays = 0) {
  const d = new Date()
  if (offsetDays) d.setDate(d.getDate() + offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function wrapSvgLines(text, maxChars = 22, maxLines = 12) {
  const lines = []
  for (const para of String(text ?? '').split(/\r?\n/)) {
    const clean = para.trim()
    if (!clean) {
      if (lines.length && lines[lines.length - 1] !== '') lines.push('')
      continue
    }
    let idx = 0
    while (idx < clean.length && lines.length < maxLines) {
      lines.push(clean.slice(idx, idx + maxChars))
      idx += maxChars
    }
    if (lines.length >= maxLines) break
  }
  return lines.length ? lines : ['（暂未选择金句片段）']
}

/**
 * Right-dock local style observation panel (neutral, non-punitive, whitelist-aware).
 */
export function HealthPanel({ content = '', editable = false, whitelist = [], characterNames = [], neutral = false, onFixQuotes, onJumpText, onAddWhitelist, onRemoveWhitelist }) {
  const report = useMemo(() => analyzeProseHealth(content, { whitelist, characterNames, neutral }), [content, whitelist, characterNames, neutral])
  return (
    <div className="qibi-health-panel">
      <div className="qibi-health-hero">
        {!neutral && report.score !== null ? (
          <div className={`qibi-health-score${report.score >= 85 ? ' good' : report.score >= 70 ? ' mid' : ' warn'}`}>
            <strong>{report.score}</strong>
            <span>参考分</span>
          </div>
        ) : (
          <div className="qibi-health-score neutral">
            <strong>观察</strong>
            <span>不打分</span>
          </div>
        )}
        <div className="qibi-health-kpis">
          <div><span>总字符</span><b>{report.totalChars.toLocaleString()}</b></div>
          <div><span>平均句长</span><b>{report.avgSentenceLen} 字</b></div>
          <div><span>对话占比</span><b>{report.dialogueRatio}%</b></div>
          <div><span>直引号</span><b>{report.punctuation.straightQuotes}</b></div>
        </div>
      </div>

      <div className="qibi-sub qibi-health-disclaimer">
        {neutral
          ? '已开启自由观察：不打分、不评判。重复与独特比喻可能是你的风格，随时加入白名单。'
          : '提示仅供参考；如果你是有意使用某类表达，点旁边的 × 加入白名单即可。'}
      </div>

      {report.punctuation.straightQuotes > 0 && editable && onFixQuotes && (
        <button type="button" className="qibi-btn primary qibi-health-fix" onClick={onFixQuotes}>
          一键将直引号转为中文弯引号 “”
        </button>
      )}

      <div className="qibi-health-block">
        <div className="qibi-health-title">标点密度</div>
        <div className="qibi-health-pills">
          <span className="qibi-chip">感叹号 {report.punctuation.bangs}</span>
          <span className="qibi-chip">省略号 {report.punctuation.ellipses}</span>
          <span className="qibi-chip">破折号 {report.punctuation.dashes}</span>
        </div>
      </div>

      <div className="qibi-health-block">
        <div className="qibi-health-title">常见套话频次（{report.cliches.reduce((s, x) => s + x.count, 0)} 处）</div>
        {report.cliches.length === 0 ? (
          <div className="qibi-sub">未出现高频套话（或已加入你的白名单）。</div>
        ) : (
          <div className="qibi-health-tags">
            {report.cliches.slice(0, 14).map(item => (
              <span key={item.phrase} className="qibi-health-tag-wrap">
                <button
                  type="button"
                  className="qibi-health-tag"
                  onClick={() => onJumpText?.(item.phrase)}
                  title="点击在正文中查找"
                >
                  {item.phrase} <em>{item.count}</em>
                </button>
                {editable && onAddWhitelist && (
                  <button
                    type="button"
                    className="qibi-health-ignore"
                    title="加入风格白名单，不再提醒"
                    aria-label={`忽略 ${item.phrase}`}
                    onClick={() => onAddWhitelist(item.phrase)}
                  >×</button>
                )}
              </span>
            ))}
          </div>
        )}
      </div>

      {report.repeatedOpeners.length > 0 && (
        <div className="qibi-health-block">
          <div className="qibi-health-title">重复段首（≥3 次，可能是刻意排比）</div>
          <div className="qibi-health-tags">
            {report.repeatedOpeners.map(item => (
              <span key={item.opener} className="qibi-health-tag-wrap">
                <button
                  type="button"
                  className="qibi-health-tag"
                  onClick={() => onJumpText?.(item.opener)}
                >
                  “{item.opener}” <em>{item.count}</em>
                </button>
                {editable && onAddWhitelist && (
                  <button
                    type="button"
                    className="qibi-health-ignore"
                    title="加入白名单，保留排比"
                    aria-label={`忽略 ${item.opener}`}
                    onClick={() => onAddWhitelist(item.opener)}
                  >×</button>
                )}
              </span>
            ))}
          </div>
        </div>
      )}

      {report.deHints.length > 0 && (
        <div className="qibi-health-block">
          <div className="qibi-health-title">的 / 得 / 地 提示（仅供参考）</div>
          <ul className="qibi-health-list">
            {report.deHints.slice(0, 10).map((item, i) => (
              <li key={`${item.text}-${i}`}>
                <button type="button" className="qibi-link-btn" onClick={() => onJumpText?.(item.text)}>
                  {item.text}
                </button>
                <span className="qibi-sub">{item.label}</span>
                {editable && onAddWhitelist && (
                  <button
                    type="button"
                    className="qibi-health-ignore"
                    title="加入白名单"
                    aria-label={`忽略 ${item.text}`}
                    onClick={() => onAddWhitelist(item.text)}
                  >×</button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {Array.isArray(whitelist) && whitelist.length > 0 && (
        <div className="qibi-health-block">
          <div className="qibi-health-title">已加入风格白名单</div>
          <div className="qibi-health-tags">
            {whitelist.map(word => (
              <span key={word} className="qibi-health-tag-wrap muted">
                <span className="qibi-health-tag">{word}</span>
                {editable && onRemoveWhitelist && (
                  <button type="button" className="qibi-health-ignore" aria-label={`移出白名单 ${word}`} onClick={() => onRemoveWhitelist(word)}>×</button>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Right-dock per-chapter private margin annotations / revision todos.
 */
export function AnnotationsPanel({ chapterId, items = [], editable = false, onSave }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const text = draft.trim()
    if (!text || !chapterId || !editable) return
    onSave?.([{ id: makeId('note'), text, done: false, createdAt: new Date().toISOString() }, ...items])
    setDraft('')
  }
  const toggle = id => {
    if (!editable) return
    onSave?.(items.map(it => (it.id === id ? { ...it, done: !it.done } : it)))
  }
  const remove = id => {
    if (!editable) return
    onSave?.(items.filter(it => it.id !== id))
  }
  if (!chapterId) return <div className="qibi-sub">请先选择一章，再记录本章批注与待办。</div>
  return (
    <div className="qibi-notes-panel">
      <div className="qibi-notes-compose">
        <textarea
          className="qibi-textarea"
          rows={2}
          value={draft}
          disabled={!editable}
          onChange={e => setDraft(e.target.value)}
          placeholder="记一条本章批注、润色待办或伏笔提醒…"
          onKeyDown={e => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault()
              add()
            }
          }}
        />
        <button type="button" className="qibi-btn primary" disabled={!editable || !draft.trim()} onClick={add}>
          <IconPlus size={13} /> 添加
        </button>
      </div>
      {items.length === 0 ? (
        <div className="qibi-sub">本章还没有批注。写作时的灵感、修改提醒可以安心留在这里，不会混入正文导出。</div>
      ) : (
        <ul className="qibi-notes-list">
          {items.map(note => (
            <li key={note.id} className={`qibi-note-item${note.done ? ' done' : ''}`}>
              <button
                type="button"
                className={`qibi-note-check${note.done ? ' on' : ''}`}
                disabled={!editable}
                onClick={() => toggle(note.id)}
                aria-label={note.done ? '标记未完成' : '标记已完成'}
              >
                {note.done ? <IconCheck size={11} /> : null}
              </button>
              <div className="qibi-note-text">{note.text}</div>
              {editable && (
                <button type="button" className="qibi-icon-btn ghost" onClick={() => remove(note.id)} aria-label="删除批注">
                  <IconTrash size={12} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/**
 * Literary quote share-card modal (SVG export + PNG canvas download).
 */
export function ShareCardDialog({ open, onClose, novelTitle = '', chapterTitle = '', author = '', excerpt = '', accent = '#9c5a4a' }) {
  const [tone, setTone] = useState('paper')
  if (!open) return null
  const palettes = {
    paper: { bg: '#faf6ee', ink: '#2c2723', muted: '#7a7066', border: '#e3d9c9', accent: accent || '#9c5a4a' },
    ink: { bg: '#1e1c1a', ink: '#efe9df', muted: '#a49b90', border: '#38332e', accent: '#d89b86' },
    mist: { bg: '#f1f4f2', ink: '#22302a', muted: '#60736b', border: '#cfd8d3', accent: '#487364' },
    blush: { bg: '#fbf3f2', ink: '#3a272a', muted: '#856a6d', border: '#e9d3d2', accent: '#b46572' },
  }
  const p = palettes[tone] ?? palettes.paper
  const lines = wrapSvgLines(excerpt, 20, 11)
  const height = 220 + lines.length * 36
  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="${height}" viewBox="0 0 600 ${height}">
  <rect width="600" height="${height}" rx="20" fill="${p.bg}"/>
  <rect x="24" y="24" width="552" height="${height - 48}" rx="14" fill="none" stroke="${p.border}" stroke-width="1.5"/>
  <text x="58" y="82" font-family="Georgia, 'Noto Serif SC', 'STSong', serif" font-size="44" fill="${p.accent}" opacity="0.55">“</text>
  ${lines.map((line, i) => `<text x="64" y="${126 + i * 36}" font-family="'LXGW WenKai', 'Noto Serif SC', 'STSong', serif" font-size="22" fill="${p.ink}" letter-spacing="0.4">${escapeXml(line)}</text>`).join('\n  ')}
  <line x1="64" y1="${height - 84}" x2="124" y2="${height - 84}" stroke="${p.accent}" stroke-width="2"/>
  <text x="64" y="${height - 54}" font-family="'Noto Serif SC', 'STSong', serif" font-size="15" fill="${p.muted}">《${escapeXml(novelTitle || '未命名')}》${chapterTitle ? ` · ${escapeXml(chapterTitle)}` : ''}</text>
  ${author ? `<text x="536" y="${height - 54}" text-anchor="end" font-family="'Noto Serif SC', 'STSong', serif" font-size="14" fill="${p.muted}">${escapeXml(author)}</text>` : ''}
</svg>`

  const downloadSvg = () => {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(novelTitle || 'quote').replace(/[\\/:*?"<>|]/g, '_')}-card.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadPng = () => {
    const img = new Image()
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 1200
      canvas.height = height * 2
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob(blob => {
          if (!blob) return
          const pngUrl = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = pngUrl
          a.download = `${(novelTitle || 'quote').replace(/[\\/:*?"<>|]/g, '_')}-card.png`
          a.click()
          URL.revokeObjectURL(pngUrl)
        }, 'image/png')
      }
      URL.revokeObjectURL(url)
    }
    img.onerror = () => URL.revokeObjectURL(url)
    img.src = url
  }

  return (
    <div className="qibi-modal-backdrop" onClick={onClose}>
      <div className="qibi-modal qibi-share-modal" role="dialog" aria-modal="true" aria-label="生成金句卡片" onClick={e => e.stopPropagation()}>
        <div className="qibi-modal-head">
          <h3>金句分享卡片</h3>
          <button type="button" className="qibi-icon-btn ghost" onClick={onClose} aria-label="关闭"><IconClose size={15} /></button>
        </div>
        <div className="qibi-share-tones">
          {[
            ['paper', '宣纸暖白'],
            ['blush', '海棠微粉'],
            ['mist', '青瓷淡雾'],
            ['ink', '夜墨深色'],
          ].map(([id, label]) => (
            <button key={id} type="button" className={`qibi-chip-btn${tone === id ? ' on' : ''}`} onClick={() => setTone(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className="qibi-share-preview">
          <div className="qibi-share-card" style={{ background: p.bg, borderColor: p.border, color: p.ink }}>
            <div className="qibi-share-mark" style={{ color: p.accent }}>“</div>
            <div className="qibi-share-body">
              {lines.map((line, i) => <div key={i}>{line || '\u00a0'}</div>)}
            </div>
            <div className="qibi-share-foot" style={{ borderTopColor: p.accent, color: p.muted }}>
              <span>《{novelTitle || '未命名'}》{chapterTitle ? ` · ${chapterTitle}` : ''}</span>
              {author ? <span>{author}</span> : null}
            </div>
          </div>
        </div>
        <div className="qibi-modal-foot">
          <button type="button" className="qibi-btn" onClick={downloadSvg}><IconDownload size={14} /> 下载 SVG</button>
          <button type="button" className="qibi-btn primary" onClick={downloadPng}><IconDownload size={14} /> 下载 PNG</button>
        </div>
      </div>
    </div>
  )
}

const ScopeControls = ({ value, onChange, editable }) => (
  <div className="qibi-scope-row">
    <label className="qibi-check">
      <input
        type="checkbox"
        checked={Boolean(value?.secret)}
        disabled={!editable}
        onChange={e => onChange({ ...value, secret: e.target.checked })}
      />
      <span>仅作者私密（不喂给 AI）</span>
    </label>
    <label className="qibi-scope-from">
      <span>生效章号</span>
      <input
        className="qibi-input"
        type="number"
        min="1"
        max="9999"
        disabled={!editable}
        placeholder="全程"
        value={value?.fromChapter ?? ''}
        onChange={e => onChange({ ...value, fromChapter: e.target.value })}
      />
    </label>
  </div>
)

const ScopeBadges = ({ item }) => (
  <>
    {item?.secret ? <span className="qibi-chip secret">私密</span> : null}
    {Number(item?.fromChapter) > 0 ? <span className="qibi-chip unlock">第{Number(item.fromChapter)}章起</span> : null}
  </>
)

/**
 * Unified "书房" (Studio) view: Author Rules, Factions, Map Layout, Codex, Timeline,
 * Character Relationships (bidirectional call names), Inspiration Snippets, and Stats.
 */
export function StudioTab({
  novel,
  chapters = [],
  characters = [],
  extras,
  resolvedGenreProfile,
  editable = false,
  initialSub = 'rules',
  onSaveExtras,
  onInsertSnippet,
  onJumpChapter,
  onNotify,
}) {
  const [sub, setSub] = useState(initialSub)
  const [rulesDraft, setRulesDraft] = useState(() => String(extras?.authorRules ?? ''))
  const [labelDrafts, setLabelDrafts] = useState(() => ({ ...(extras?.customStateLabels ?? {}) }))
  const [wlInput, setWlInput] = useState('')
  const [codexFilter, setCodexFilter] = useState('')
  const [codexForm, setCodexForm] = useState({ id: null, category: '设定', title: '', aliases: '', content: '', secret: false, fromChapter: '' })
  const [facForm, setFacForm] = useState({ id: null, name: '', stance: '', leader: '', territory: '', members: '', relations: '', note: '', secret: false, fromChapter: '' })
  const [locForm, setLocForm] = useState({ id: null, region: '', name: '', direction: '', faction: '', neighbors: '', feature: '', chapterId: '', secret: false, fromChapter: '' })
  const [tlForm, setTlForm] = useState({ dateLabel: '', strand: '', major: false, title: '', detail: '', chapterId: '', secret: false, fromChapter: '' })
  const [tlStrandFilter, setTlStrandFilter] = useState('')
  const [tlMajorOnly, setTlMajorOnly] = useState(false)
  const [relForm, setRelForm] = useState({ fromName: '', toName: '', stage: '', callFromTo: '', callToFrom: '', note: '', secret: false, fromChapter: '' })
  const [snipForm, setSnipForm] = useState({ text: '', tag: '' })

  useEffect(() => {
    setRulesDraft(String(extras?.authorRules ?? ''))
    setLabelDrafts({ ...(extras?.customStateLabels ?? {}) })
  }, [novel?.id, extras?.authorRules, extras?.customStateLabels])

  const codex = Array.isArray(extras?.codex) ? extras.codex : []
  const factions = Array.isArray(extras?.factions) ? extras.factions : []
  const locations = Array.isArray(extras?.locations) ? extras.locations : []
  const timeline = Array.isArray(extras?.timeline) ? extras.timeline : []
  const relationships = Array.isArray(extras?.relationships) ? extras.relationships : []
  const snippets = Array.isArray(extras?.snippets) ? extras.snippets : []
  const styleWhitelist = Array.isArray(extras?.styleWhitelist) ? extras.styleWhitelist : []
  const savedCodexCats = Array.isArray(extras?.codexCategories) ? extras.codexCategories : []
  const writingLog = extras?.writingLog && typeof extras.writingLog === 'object' ? extras.writingLog : {}

  const locationRegions = useMemo(() => {
    const groups = new Map()
    for (const loc of locations) {
      const reg = String(loc.region ?? '').trim() || '未分大区'
      if (!groups.has(reg)) groups.set(reg, [])
      groups.get(reg).push(loc)
    }
    return [...groups.entries()]
  }, [locations])

  const codexCategories = useMemo(() => {
    const seen = new Set()
    const out = []
    for (const c of [...DEFAULT_CODEX_CATEGORIES, ...savedCodexCats, ...codex.map(it => it.category)]) {
      const clean = String(c ?? '').trim()
      if (!clean || seen.has(clean)) continue
      seen.add(clean)
      out.push(clean)
    }
    return out
  }, [savedCodexCats, codex])

  const timelineStrands = useMemo(() => {
    const set = new Set()
    for (const it of timeline) {
      const s = String(it.strand ?? '').trim()
      if (s) set.add(s)
    }
    return [...set]
  }, [timeline])

  const visibleTimeline = useMemo(
    () => timeline.filter(it => {
      if (tlMajorOnly && it.major !== true) return false
      if (tlStrandFilter && String(it.strand ?? '').trim() !== tlStrandFilter) return false
      return true
    }),
    [timeline, tlStrandFilter, tlMajorOnly],
  )

  const genreSuggestion = useMemo(
    () => ((extras?.genreProfile ?? 'auto') === 'auto' ? detectGenreSuggestion(novel?.genre ?? '') : null),
    [extras?.genreProfile, novel?.genre],
  )

  // Writing stats calculations (last 84 days = 12 weeks)
  const heatmap = useMemo(() => {
    const cells = []
    let streak = 0
    let last30 = 0
    let maxDay = 1
    for (let i = 83; i >= 0; i -= 1) {
      const key = todayKey(-i)
      const val = Math.max(0, Number(writingLog[key] ?? 0) || 0)
      if (val > maxDay) maxDay = val
      if (i < 30) last30 += val
      cells.push({ key, val })
    }
    for (let i = 0; i < 365; i += 1) {
      const key = todayKey(-i)
      const val = Math.max(0, Number(writingLog[key] ?? 0) || 0)
      if (val > 0) streak += 1
      else if (i === 0) continue // allow not having written yet today
      else break
    }
    const totalWords = chapters.reduce((s, c) => s + Number(c.wordCount ?? 0), 0)
    const avgWords = chapters.length ? Math.round(totalWords / chapters.length) : 0
    const maxChapter = Math.max(1, ...chapters.map(c => Number(c.wordCount ?? 0)))
    return { cells, maxDay, streak, last30, totalWords, avgWords, maxChapter }
  }, [writingLog, chapters])

  const filteredCodex = useMemo(() => {
    const q = codexFilter.trim().toLowerCase()
    if (!q) return codex
    return codex.filter(item =>
      [item.category, item.title, item.aliases, item.content].some(v => String(v ?? '').toLowerCase().includes(q)),
    )
  }, [codex, codexFilter])

  const normFromChapter = raw => {
    const n = Number(raw)
    return Number.isSafeInteger(n) && n > 0 ? n : null
  }

  const saveCodex = () => {
    if (!editable || !codexForm.title.trim()) return
    const category = codexForm.category.trim() || '自由词条'
    const nextItem = {
      id: codexForm.id || makeId('cx'),
      category,
      title: codexForm.title.trim(),
      aliases: codexForm.aliases.trim(),
      content: codexForm.content.trim(),
      secret: Boolean(codexForm.secret),
      fromChapter: normFromChapter(codexForm.fromChapter),
      updatedAt: new Date().toISOString(),
    }
    const nextList = codexForm.id
      ? codex.map(it => (it.id === codexForm.id ? nextItem : it))
      : [nextItem, ...codex]
    const patch = { codex: nextList }
    if (!DEFAULT_CODEX_CATEGORIES.includes(category) && !savedCodexCats.includes(category)) {
      patch.codexCategories = [...savedCodexCats, category]
    }
    onSaveExtras?.(patch)
    setCodexForm({ id: null, category, title: '', aliases: '', content: '', secret: false, fromChapter: '' })
  }

  const addTimeline = () => {
    if (!editable || !tlForm.title.trim()) return
    const entry = {
      id: makeId('tl'),
      dateLabel: tlForm.dateLabel.trim() || '未标注时间',
      strand: tlForm.strand.trim(),
      major: Boolean(tlForm.major),
      title: tlForm.title.trim(),
      detail: tlForm.detail.trim(),
      chapterId: tlForm.chapterId ? Number(tlForm.chapterId) : null,
      secret: Boolean(tlForm.secret),
      fromChapter: normFromChapter(tlForm.fromChapter),
    }
    onSaveExtras?.({ timeline: [...timeline, entry] })
    setTlForm({ dateLabel: '', strand: tlForm.strand, major: false, title: '', detail: '', chapterId: '', secret: false, fromChapter: '' })
  }

  const saveFaction = () => {
    if (!editable || !facForm.name.trim()) return
    const entry = {
      id: facForm.id || makeId('fac'),
      name: facForm.name.trim(),
      stance: facForm.stance.trim(),
      leader: facForm.leader.trim(),
      territory: facForm.territory.trim(),
      members: facForm.members.trim(),
      relations: facForm.relations.trim(),
      note: facForm.note.trim(),
      secret: Boolean(facForm.secret),
      fromChapter: normFromChapter(facForm.fromChapter),
    }
    const nextList = facForm.id
      ? factions.map(it => (it.id === facForm.id ? entry : it))
      : [entry, ...factions]
    onSaveExtras?.({ factions: nextList })
    setFacForm({ id: null, name: '', stance: '', leader: '', territory: '', members: '', relations: '', note: '', secret: false, fromChapter: '' })
  }

  const saveLocation = () => {
    if (!editable || !locForm.name.trim()) return
    const entry = {
      id: locForm.id || makeId('loc'),
      region: locForm.region.trim() || '未分大区',
      name: locForm.name.trim(),
      direction: locForm.direction.trim(),
      faction: locForm.faction.trim(),
      neighbors: locForm.neighbors.trim(),
      feature: locForm.feature.trim(),
      chapterId: locForm.chapterId ? Number(locForm.chapterId) : null,
      secret: Boolean(locForm.secret),
      fromChapter: normFromChapter(locForm.fromChapter),
    }
    const nextList = locForm.id
      ? locations.map(it => (it.id === locForm.id ? entry : it))
      : [...locations, entry]
    onSaveExtras?.({ locations: nextList })
    setLocForm({ id: null, region: locForm.region, name: '', direction: '', faction: '', neighbors: '', feature: '', chapterId: '', secret: false, fromChapter: '' })
  }

  const saveRules = () => {
    if (!editable) return
    onSaveExtras?.({ authorRules: rulesDraft.slice(0, 6000) })
    onNotify?.('已保存本书创作公约（AI 生成与对话均会优先遵循）')
  }

  const saveCustomLabels = () => {
    if (!editable) return
    onSaveExtras?.({ customStateLabels: labelDrafts })
    onNotify?.('已更新自定义人物栏位名称')
  }

  const addWhitelistItem = () => {
    const word = wlInput.trim()
    if (!editable || !word || styleWhitelist.includes(word)) return
    onSaveExtras?.({ styleWhitelist: [...styleWhitelist, word] })
    setWlInput('')
  }

  const addRelationship = () => {
    if (!editable || !relForm.fromName.trim() || !relForm.toName.trim()) return
    const entry = {
      id: makeId('rel'),
      fromName: relForm.fromName.trim(),
      toName: relForm.toName.trim(),
      stage: relForm.stage.trim(),
      callFromTo: relForm.callFromTo.trim(),
      callToFrom: relForm.callToFrom.trim(),
      note: relForm.note.trim(),
      secret: Boolean(relForm.secret),
      fromChapter: normFromChapter(relForm.fromChapter),
    }
    onSaveExtras?.({ relationships: [entry, ...relationships] })
    setRelForm({ fromName: '', toName: '', stage: '', callFromTo: '', callToFrom: '', note: '', secret: false, fromChapter: '' })
  }

  const addSnippet = () => {
    if (!editable || !snipForm.text.trim()) return
    const entry = {
      id: makeId('sn'),
      text: snipForm.text.trim(),
      tag: snipForm.tag.trim() || '灵感',
      createdAt: new Date().toISOString(),
    }
    onSaveExtras?.({ snippets: [entry, ...snippets] })
    setSnipForm({ text: '', tag: '' })
  }

  const copyText = async text => {
    try {
      await navigator.clipboard?.writeText(text)
      onNotify?.('已复制到剪贴板')
    } catch {
      onNotify?.('未能自动复制，请手动选中')
    }
  }

  return (
    <div className="qibi-studio">
      <div className="qibi-studio-head">
        <div>
          <h2 className="qibi-studio-title">书房</h2>
          <p className="qibi-sub">与书稿独立存放的创作手账（保存在插件扩展文件 `qibi-extras.json`，不改动起笔原始数据库结构）。</p>
        </div>
        <label className="qibi-studio-genre">
          <span>题材视角</span>
          <select
            className="qibi-select"
            value={extras?.genreProfile ?? 'auto'}
            disabled={!editable}
            onChange={e => onSaveExtras?.({ genreProfile: e.target.value })}
          >
            {GENRE_PROFILE_OPTIONS.map(opt => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </select>
          <span className="qibi-chip">{resolvedGenreProfile?.label ?? '通用'}</span>
        </label>
      </div>

      {genreSuggestion && (
        <div className="qibi-genre-suggest" role="status">
          <span>
            {genreSuggestion.hybrid
              ? `检测到混合/原创题材（${genreSuggestion.matched.join(' + ')}），已默认走「无模板 / 自由原创」，避免被单一类型框住。`
              : `当前题材含「${genreSuggestion.label}」关键词。不想套用类型视角时，可一键切到「无模板 / 自由原创」。`}
          </span>
          {editable && (
            <button
              type="button"
              className="qibi-btn small"
              onClick={() => onSaveExtras?.({ genreProfile: genreSuggestion.hybrid ? genreSuggestion.id : 'freeform' })}
            >
              {genreSuggestion.hybrid ? `切到${genreSuggestion.label}` : '切到无模板模式'}
            </button>
          )}
        </div>
      )}

      <div className="qibi-studio-tabs" role="tablist" aria-label="书房分区">
        {[
          ['rules', extras?.authorRules?.trim() ? '创作公约 · 已启用' : '创作公约'],
          ['factions', `势力 (${factions.length})`],
          ['map', `地图布局 (${locations.length})`],
          ['timeline', `年表 / 重大事件 (${timeline.length})`],
          ['relationships', `关系网 (${relationships.length})`],
          ['codex', `设定集 (${codex.length})`],
          ['snippets', `灵感箱 (${snippets.length})`],
          ['stats', '写作统计'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={sub === id}
            className={`qibi-studio-tab${sub === id ? ' on' : ''}`}
            onClick={() => setSub(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {sub === 'rules' && (
        <div className="qibi-studio-grid">
          <div className="qibi-card qibi-rules-card">
            <h3>本书创作公约（AI 最高优先级）</h3>
            <p className="qibi-sub">用你自己的话定义这本书的世界规律、语感癖好、禁忌和反常写法。每次调用 AI（面板内与对话）都会优先服从这里，而不是任何默认模板。</p>
            <textarea
              className="qibi-textarea"
              rows={8}
              maxLength={6000}
              disabled={!editable}
              value={rulesDraft}
              onChange={e => setRulesDraft(e.target.value)}
              placeholder="例如：\n- 世界没有线性时间，回忆与当下可以交错。\n- 允许长独白和重复句式，不要为了顺口而磨平我的语感。\n- 不要主动帮我加爽点、钩子或强行圆满。\n- AI 只负责帮我找自洽漏洞或给反套路灵感。"
            />
            <div className="qibi-rule-starters">
              {RULE_STARTERS.map(line => (
                <button
                  key={line}
                  type="button"
                  className="qibi-chip"
                  disabled={!editable}
                  onClick={() => setRulesDraft(prev => (prev.trim() ? `${prev.trim()}\n- ${line}` : `- ${line}`))}
                >+ {line.slice(0, 14)}…</button>
              ))}
            </div>
            <div className="qibi-row-end">
              <span className="qibi-sub">{rulesDraft.length} / 6000</span>
              <button type="button" className="qibi-btn primary" disabled={!editable} onClick={saveRules}>
                <IconCheck size={14} /> 保存创作公约
              </button>
            </div>
          </div>

          <div className="qibi-studio-list">
            <div className="qibi-card">
              <h3>风格观察白名单</h3>
              <p className="qibi-sub">故意使用的意象、口癖或排比词放在这里，右栏「风格观察」就不会再提示它们。</p>
              <div className="qibi-form-row">
                <input
                  className="qibi-input"
                  value={wlInput}
                  disabled={!editable}
                  onChange={e => setWlInput(e.target.value)}
                  placeholder="输入要保留的词或段首（如：仿佛 / 宛如）"
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addWhitelistItem() } }}
                />
                <button type="button" className="qibi-btn" disabled={!editable || !wlInput.trim()} onClick={addWhitelistItem}>加入白名单</button>
              </div>
              {styleWhitelist.length === 0 ? (
                <div className="qibi-sub">暂未添加白名单。</div>
              ) : (
                <div className="qibi-health-tags">
                  {styleWhitelist.map(word => (
                    <span key={word} className="qibi-health-tag-wrap muted">
                      <span className="qibi-health-tag">{word}</span>
                      {editable && (
                        <button type="button" className="qibi-health-ignore" aria-label={`移除 ${word}`} onClick={() => onSaveExtras?.({ styleWhitelist: styleWhitelist.filter(x => x !== word) })}>×</button>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <details className="qibi-card qibi-custom-labels">
              <summary>自定义人物账本栏位名称（可选）</summary>
              <p className="qibi-sub">留空则沿用当前题材默认名；比如把「境界 / 阶段」改成「异化程度」或「梦层深度」。</p>
              <div className="qibi-labels-grid">
                {STATE_LABEL_KEYS.map(([key, fallback]) => (
                  <label key={key} className="qibi-field">
                    <span className="qibi-label">{fallback}</span>
                    <input
                      className="qibi-input"
                      disabled={!editable}
                      placeholder={resolvedGenreProfile?.stateLabels?.[key] || fallback}
                      value={labelDrafts[key] ?? ''}
                      onChange={e => setLabelDrafts(prev => ({ ...prev, [key]: e.target.value }))}
                    />
                  </label>
                ))}
              </div>
              <div className="qibi-row-end" style={{ marginTop: 10 }}>
                <button type="button" className="qibi-btn" disabled={!editable} onClick={saveCustomLabels}>保存栏位名称</button>
              </div>
            </details>
          </div>
        </div>
      )}

      {sub === 'factions' && (
        <div className="qibi-studio-grid">
          <div className="qibi-card">
            <h3>{facForm.id ? '编辑势力' : '新增势力 / 阵营'}</h3>
            <div className="qibi-form-row">
              <input className="qibi-input" placeholder="势力名称（如：钦天监正历司）" value={facForm.name} disabled={!editable} onChange={e => setFacForm({ ...facForm, name: e.target.value })} />
              <input className="qibi-input" placeholder="定位 / 目标（如：维稳 / 革新）" value={facForm.stance} disabled={!editable} onChange={e => setFacForm({ ...facForm, stance: e.target.value })} />
            </div>
            <div className="qibi-form-row">
              <input className="qibi-input" list="qibi-char-names" placeholder="首领 / 关键代表" value={facForm.leader} disabled={!editable} onChange={e => setFacForm({ ...facForm, leader: e.target.value })} />
              <input className="qibi-input" placeholder="核心地盘 / 总部" value={facForm.territory} disabled={!editable} onChange={e => setFacForm({ ...facForm, territory: e.target.value })} />
            </div>
            <input className="qibi-input" placeholder="主要成员 / 下属分支（可选）" value={facForm.members} disabled={!editable} onChange={e => setFacForm({ ...facForm, members: e.target.value })} />
            <input className="qibi-input" placeholder="与其他势力的敌友 / 博弈关系" value={facForm.relations} disabled={!editable} onChange={e => setFacForm({ ...facForm, relations: e.target.value })} />
            <textarea className="qibi-textarea" rows={3} placeholder="掌握的资源、禁忌、暗线或内部矛盾…" value={facForm.note} disabled={!editable} onChange={e => setFacForm({ ...facForm, note: e.target.value })} />
            <ScopeControls value={facForm} onChange={setFacForm} editable={editable} />
            <div className="qibi-row-end">
              {facForm.id && (
                <button type="button" className="qibi-btn ghost" onClick={() => setFacForm({ id: null, name: '', stance: '', leader: '', territory: '', members: '', relations: '', note: '', secret: false, fromChapter: '' })}>取消</button>
              )}
              <button type="button" className="qibi-btn primary" disabled={!editable || !facForm.name.trim()} onClick={saveFaction}>
                <IconPlus size={14} /> {facForm.id ? '保存势力' : '加入势力格局'}
              </button>
            </div>
          </div>
          <div className="qibi-studio-list">
            {factions.length === 0 ? (
              <div className="qibi-empty-card">势力格局为空。记录朝堂派系、宗门、商会、组织目标与敌友关系，AI 写正文时会自动带上。</div>
            ) : factions.map(fac => (
              <article key={fac.id} className={`qibi-entry-card${fac.secret ? ' secret' : ''}`}>
                <div className="qibi-entry-head">
                  <strong>{fac.name}</strong>
                  {fac.stance ? <span className="qibi-chip">{fac.stance}</span> : null}
                  <ScopeBadges item={fac} />
                  {fac.territory ? <span className="qibi-sub">地盘：{fac.territory}</span> : null}
                  {editable && (
                    <span className="qibi-entry-actions">
                      <button type="button" className="qibi-link-btn" onClick={() => onSaveExtras?.({ factions: factions.map(x => (x.id === fac.id ? { ...x, secret: !x.secret } : x)) })}>{fac.secret ? '公开' : '设私密'}</button>
                      <button type="button" className="qibi-link-btn" onClick={() => setFacForm({ ...fac, fromChapter: fac.fromChapter ?? '' })}>编辑</button>
                      <button type="button" className="qibi-icon-btn ghost" onClick={() => onSaveExtras?.({ factions: factions.filter(x => x.id !== fac.id) })} aria-label="删除"><IconTrash size={13} /></button>
                    </span>
                  )}
                </div>
                {(fac.leader || fac.members) && (
                  <div className="qibi-rel-calls">
                    {fac.leader ? <span>首领：<b>{fac.leader}</b></span> : null}
                    {fac.members ? <span>成员：{fac.members}</span> : null}
                  </div>
                )}
                {fac.relations ? <div className="qibi-rel-calls"><span>关系：{fac.relations}</span></div> : null}
                {fac.note ? <p className="qibi-entry-body">{fac.note}</p> : null}
              </article>
            ))}
          </div>
        </div>
      )}

      {sub === 'map' && (
        <div className="qibi-studio-grid">
          <div className="qibi-card">
            <h3>{locForm.id ? '编辑地点' : '新增地图节点 / 区域'}</h3>
            <div className="qibi-form-row">
              <input className="qibi-input" list="qibi-map-regions" placeholder="所属大区（如：南洋 / 天京）" value={locForm.region} disabled={!editable} onChange={e => setLocForm({ ...locForm, region: e.target.value })} />
              <datalist id="qibi-map-regions">
                {locationRegions.map(([reg]) => <option key={reg} value={reg} />)}
              </datalist>
              <input className="qibi-input" placeholder="地点名（如：绝音礁）" value={locForm.name} disabled={!editable} onChange={e => setLocForm({ ...locForm, name: e.target.value })} />
            </div>
            <div className="qibi-form-row">
              <input className="qibi-input" placeholder="方位 / 坐标（如：赤道以南七度）" value={locForm.direction} disabled={!editable} onChange={e => setLocForm({ ...locForm, direction: e.target.value })} />
              <input className="qibi-input" list="qibi-faction-names" placeholder="控制势力（可选）" value={locForm.faction} disabled={!editable} onChange={e => setLocForm({ ...locForm, faction: e.target.value })} />
              <datalist id="qibi-faction-names">
                {factions.map(f => <option key={f.id} value={f.name} />)}
              </datalist>
            </div>
            <input className="qibi-input" placeholder="相邻 / 连通地点（如：天京东港 ⇄ 南陆牧司）" value={locForm.neighbors} disabled={!editable} onChange={e => setLocForm({ ...locForm, neighbors: e.target.value })} />
            <select className="qibi-select" value={locForm.chapterId} disabled={!editable} onChange={e => setLocForm({ ...locForm, chapterId: e.target.value })}>
              <option value="">不关联章节</option>
              {chapters.map((c, idx) => <option key={c.id} value={c.id}>第 {idx + 1} 章 · {c.title}</option>)}
            </select>
            <textarea className="qibi-textarea" rows={3} placeholder="地貌气候、交通航时、禁忌规则或隐藏设施…" value={locForm.feature} disabled={!editable} onChange={e => setLocForm({ ...locForm, feature: e.target.value })} />
            <ScopeControls value={locForm} onChange={setLocForm} editable={editable} />
            <div className="qibi-row-end">
              {locForm.id && (
                <button type="button" className="qibi-btn ghost" onClick={() => setLocForm({ id: null, region: '', name: '', direction: '', faction: '', neighbors: '', feature: '', chapterId: '', secret: false, fromChapter: '' })}>取消</button>
              )}
              <button type="button" className="qibi-btn primary" disabled={!editable || !locForm.name.trim()} onClick={saveLocation}>
                <IconPlus size={14} /> {locForm.id ? '保存地点' : '加入地图布局'}
              </button>
            </div>
          </div>
          <div className="qibi-studio-list">
            {locations.length === 0 ? (
              <div className="qibi-empty-card">地图布局为空。按大区登记地点、方位、控制势力与连通关系，写航程与行军时空间逻辑不会穿帮。</div>
            ) : (
              <div className="qibi-map-board">
                {locationRegions.map(([reg, items]) => (
                  <section key={reg} className="qibi-map-region">
                    <h4 className="qibi-map-region-title">{reg} <span className="qibi-sub">({items.length})</span></h4>
                    <div className="qibi-map-nodes">
                      {items.map(loc => {
                        const ch = loc.chapterId ? chapters.find(c => c.id === loc.chapterId) : null
                        return (
                          <article key={loc.id} className={`qibi-entry-card qibi-map-node${loc.secret ? ' secret' : ''}`}>
                            <div className="qibi-entry-head">
                              <strong>{loc.name}</strong>
                              {loc.direction ? <span className="qibi-chip">{loc.direction}</span> : null}
                              {loc.faction ? <span className="qibi-chip strand">{loc.faction}</span> : null}
                              <ScopeBadges item={loc} />
                              {editable && (
                                <span className="qibi-entry-actions">
                                  <button type="button" className="qibi-link-btn" onClick={() => onSaveExtras?.({ locations: locations.map(x => (x.id === loc.id ? { ...x, secret: !x.secret } : x)) })}>{loc.secret ? '公开' : '设私密'}</button>
                                  <button type="button" className="qibi-link-btn" onClick={() => setLocForm({ ...loc, chapterId: loc.chapterId ? String(loc.chapterId) : '', fromChapter: loc.fromChapter ?? '' })}>编辑</button>
                                  <button type="button" className="qibi-icon-btn ghost" onClick={() => onSaveExtras?.({ locations: locations.filter(x => x.id !== loc.id) })} aria-label="删除"><IconTrash size={13} /></button>
                                </span>
                              )}
                            </div>
                            {loc.neighbors ? <div className="qibi-rel-calls"><span>连通：{loc.neighbors}</span></div> : null}
                            {loc.feature ? <p className="qibi-entry-body">{loc.feature}</p> : null}
                            {ch && <button type="button" className="qibi-link-btn" onClick={() => onJumpChapter?.(ch.id)}>跳至《{ch.title}》</button>}
                          </article>
                        )
                      })}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {sub === 'codex' && (
        <div className="qibi-studio-grid">
          <div className="qibi-card">
            <h3>{codexForm.id ? '编辑词条' : '新增设定词条'}</h3>
            <div className="qibi-form-row">
              <input
                className="qibi-input"
                list="qibi-codex-cats"
                placeholder="分类（可自由输入，如：梦层法则）"
                value={codexForm.category}
                disabled={!editable}
                onChange={e => setCodexForm({ ...codexForm, category: e.target.value })}
              />
              <datalist id="qibi-codex-cats">
                {codexCategories.map(c => <option key={c} value={c} />)}
              </datalist>
              <input className="qibi-input" placeholder="词条名称（如：青岚院）" value={codexForm.title} disabled={!editable} onChange={e => setCodexForm({ ...codexForm, title: e.target.value })} />
            </div>
            <input className="qibi-input" placeholder="别名 / 简称（可选）" value={codexForm.aliases} disabled={!editable} onChange={e => setCodexForm({ ...codexForm, aliases: e.target.value })} />
            <textarea className="qibi-textarea" rows={5} placeholder="写下你想记住的细节、气味、禁忌或历史渊源…" value={codexForm.content} disabled={!editable} onChange={e => setCodexForm({ ...codexForm, content: e.target.value })} />
            <ScopeControls value={codexForm} onChange={setCodexForm} editable={editable} />
            <div className="qibi-row-end">
              {codexForm.id && (
                <button type="button" className="qibi-btn ghost" onClick={() => setCodexForm({ id: null, category: '设定', title: '', aliases: '', content: '', secret: false, fromChapter: '' })}>取消</button>
              )}
              <button type="button" className="qibi-btn primary" disabled={!editable || !codexForm.title.trim()} onClick={saveCodex}>
                <IconPlus size={14} /> {codexForm.id ? '保存修改' : '收入设定集'}
              </button>
            </div>
          </div>
          <div className="qibi-studio-list">
            <input className="qibi-input" placeholder="搜索设定词条…" value={codexFilter} onChange={e => setCodexFilter(e.target.value)} />
            {filteredCodex.length === 0 ? (
              <div className="qibi-empty-card">还没有匹配的词条。把地名、礼仪、器物、势力收在这里，写到后面随时翻查。</div>
            ) : filteredCodex.map(item => (
              <article key={item.id} className={`qibi-entry-card${item.secret ? ' secret' : ''}`}>
                <div className="qibi-entry-head">
                  <span className="qibi-chip">{item.category}</span>
                  <strong>{item.title}</strong>
                  <ScopeBadges item={item} />
                  {item.aliases ? <span className="qibi-sub">（{item.aliases}）</span> : null}
                  {editable && (
                    <span className="qibi-entry-actions">
                      <button type="button" className="qibi-link-btn" onClick={() => onSaveExtras?.({ codex: codex.map(x => (x.id === item.id ? { ...x, secret: !x.secret } : x)) })}>{item.secret ? '公开' : '设私密'}</button>
                      <button type="button" className="qibi-link-btn" onClick={() => setCodexForm({ ...item, fromChapter: item.fromChapter ?? '' })}>编辑</button>
                      <button type="button" className="qibi-icon-btn ghost" onClick={() => onSaveExtras?.({ codex: codex.filter(x => x.id !== item.id) })} aria-label="删除"><IconTrash size={13} /></button>
                    </span>
                  )}
                </div>
                {item.content ? <p className="qibi-entry-body">{item.content}</p> : null}
              </article>
            ))}
          </div>
        </div>
      )}

      {sub === 'timeline' && (
        <div className="qibi-studio-grid">
          <div className="qibi-card">
            <h3>新增时间 / 叙事节点</h3>
            <div className="qibi-form-row">
              <input className="qibi-input" placeholder="时间标签（如：初春 / 梦境第3夜）" value={tlForm.dateLabel} disabled={!editable} onChange={e => setTlForm({ ...tlForm, dateLabel: e.target.value })} />
              <input className="qibi-input" list="qibi-tl-strands" placeholder="支线 / 维度（可选，如：A宇宙）" value={tlForm.strand} disabled={!editable} onChange={e => setTlForm({ ...tlForm, strand: e.target.value })} />
              <datalist id="qibi-tl-strands">
                {timelineStrands.map(s => <option key={s} value={s} />)}
              </datalist>
            </div>
            <select className="qibi-select" value={tlForm.chapterId} disabled={!editable} onChange={e => setTlForm({ ...tlForm, chapterId: e.target.value })}>
              <option value="">不关联章节</option>
              {chapters.map((c, idx) => <option key={c.id} value={c.id}>第 {idx + 1} 章 · {c.title}</option>)}
            </select>
            <input className="qibi-input" placeholder="发生了什么（简短标题）" value={tlForm.title} disabled={!editable} onChange={e => setTlForm({ ...tlForm, title: e.target.value })} />
            <label className="qibi-check">
              <input type="checkbox" checked={Boolean(tlForm.major)} disabled={!editable} onChange={e => setTlForm({ ...tlForm, major: e.target.checked })} />
              <span>标记为「重大事件」（AI 上下文中始终优先保留，不会被后续节点挤掉）</span>
            </label>
            <textarea className="qibi-textarea" rows={4} placeholder="补充细节、因果、平行线交叉点或不可靠叙述提示…" value={tlForm.detail} disabled={!editable} onChange={e => setTlForm({ ...tlForm, detail: e.target.value })} />
            <ScopeControls value={tlForm} onChange={setTlForm} editable={editable} />
            <div className="qibi-row-end">
              <button type="button" className="qibi-btn primary" disabled={!editable || !tlForm.title.trim()} onClick={addTimeline}><IconPlus size={14} /> 加入年表</button>
            </div>
          </div>
          <div className="qibi-studio-list">
            {(timelineStrands.length > 0 || timeline.some(t => t.major)) && (
              <div className="qibi-mood-chips">
                <button type="button" className={`qibi-chip-btn${!tlStrandFilter && !tlMajorOnly ? ' on' : ''}`} onClick={() => { setTlStrandFilter(''); setTlMajorOnly(false) }}>全部</button>
                <button type="button" className={`qibi-chip-btn${tlMajorOnly ? ' on' : ''}`} onClick={() => setTlMajorOnly(v => !v)}>仅看重大事件</button>
                {timelineStrands.map(s => (
                  <button key={s} type="button" className={`qibi-chip-btn${tlStrandFilter === s ? ' on' : ''}`} onClick={() => setTlStrandFilter(s)}>{s}</button>
                ))}
              </div>
            )}
            {visibleTimeline.length === 0 ? (
              <div className="qibi-empty-card">年表为空。支持按「重大事件」与「支线 / 维度」记录关键转折、倒叙或多宇宙节点。</div>
            ) : (
              <ol className="qibi-timeline">
                {visibleTimeline.map(item => {
                  const ch = item.chapterId ? chapters.find(c => c.id === item.chapterId) : null
                  return (
                    <li key={item.id} className="qibi-timeline-item">
                      <span className={`qibi-timeline-dot${item.major ? ' major' : ''}`} aria-hidden="true" />
                      <div className={`qibi-entry-card${item.major ? ' major' : ''}${item.secret ? ' secret' : ''}`}>
                        <div className="qibi-entry-head">
                          {item.major ? <span className="qibi-chip major">重大事件</span> : null}
                          {item.strand ? <span className="qibi-chip strand">{item.strand}</span> : null}
                          <ScopeBadges item={item} />
                          <span className="qibi-chip">{item.dateLabel}</span>
                          <strong>{item.title}</strong>
                          {editable && (
                            <button
                              type="button"
                              className="qibi-link-btn"
                              onClick={() => onSaveExtras?.({ timeline: timeline.map(x => (x.id === item.id ? { ...x, secret: !x.secret } : x)) })}
                            >{item.secret ? '公开' : '设私密'}</button>
                          )}
                          {editable && (
                            <button
                              type="button"
                              className="qibi-link-btn"
                              onClick={() => onSaveExtras?.({ timeline: timeline.map(x => (x.id === item.id ? { ...x, major: !x.major } : x)) })}
                            >{item.major ? '取消重大' : '标为重大'}</button>
                          )}
                          {ch && (
                            <button type="button" className="qibi-link-btn" onClick={() => onJumpChapter?.(ch.id)}>
                              跳至《{ch.title}》
                            </button>
                          )}
                          {editable && (
                            <button type="button" className="qibi-icon-btn ghost" onClick={() => onSaveExtras?.({ timeline: timeline.filter(x => x.id !== item.id) })} aria-label="删除"><IconTrash size={13} /></button>
                          )}
                        </div>
                        {item.detail ? <p className="qibi-entry-body">{item.detail}</p> : null}
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
          </div>
        </div>
      )}

      {sub === 'relationships' && (
        <div className="qibi-studio-grid">
          <div className="qibi-card">
            <h3>新增人物关系 & 称呼</h3>
            <div className="qibi-form-row">
              <input className="qibi-input" list="qibi-char-names" placeholder="人物 A" value={relForm.fromName} disabled={!editable} onChange={e => setRelForm({ ...relForm, fromName: e.target.value })} />
              <input className="qibi-input" list="qibi-char-names" placeholder="人物 B" value={relForm.toName} disabled={!editable} onChange={e => setRelForm({ ...relForm, toName: e.target.value })} />
              <datalist id="qibi-char-names">
                {characters.map(c => <option key={c.id} value={c.name} />)}
              </datalist>
            </div>
            <input className="qibi-input" placeholder="当前阶段（如：试探 / 师徒 / 假意合作）" value={relForm.stage} disabled={!editable} onChange={e => setRelForm({ ...relForm, stage: e.target.value })} />
            <div className="qibi-form-row">
              <input className="qibi-input" placeholder="A 怎么称呼 B（如：沈大人 / 师兄）" value={relForm.callFromTo} disabled={!editable} onChange={e => setRelForm({ ...relForm, callFromTo: e.target.value })} />
              <input className="qibi-input" placeholder="B 怎么称呼 A（如：阿昭 / 丫头）" value={relForm.callToFrom} disabled={!editable} onChange={e => setRelForm({ ...relForm, callToFrom: e.target.value })} />
            </div>
            <textarea className="qibi-textarea" rows={3} placeholder="张力来源、秘密或称呼改变的节点…" value={relForm.note} disabled={!editable} onChange={e => setRelForm({ ...relForm, note: e.target.value })} />
            <ScopeControls value={relForm} onChange={setRelForm} editable={editable} />
            <div className="qibi-row-end">
              <button type="button" className="qibi-btn primary" disabled={!editable || !relForm.fromName.trim() || !relForm.toName.trim()} onClick={addRelationship}><IconPlus size={14} /> 记录关系</button>
            </div>
          </div>
          <div className="qibi-studio-list">
            {relationships.length === 0 ? (
              <div className="qibi-empty-card">还没有关系卡片。写群像或感情线时，把彼此怎么称呼记在这里，对话永远不会喊错。</div>
            ) : relationships.map(rel => (
              <article key={rel.id} className={`qibi-entry-card qibi-rel-card${rel.secret ? ' secret' : ''}`}>
                <div className="qibi-entry-head">
                  <strong>{rel.fromName}</strong>
                  <span className="qibi-rel-arrow">⇄</span>
                  <strong>{rel.toName}</strong>
                  {rel.stage ? <span className="qibi-chip">{rel.stage}</span> : null}
                  <ScopeBadges item={rel} />
                  {editable && (
                    <span className="qibi-entry-actions">
                      <button type="button" className="qibi-link-btn" onClick={() => onSaveExtras?.({ relationships: relationships.map(x => (x.id === rel.id ? { ...x, secret: !x.secret } : x)) })}>{rel.secret ? '公开' : '设私密'}</button>
                      <button type="button" className="qibi-icon-btn ghost" onClick={() => onSaveExtras?.({ relationships: relationships.filter(x => x.id !== rel.id) })} aria-label="删除"><IconTrash size={13} /></button>
                    </span>
                  )}
                </div>
                {(rel.callFromTo || rel.callToFrom) && (
                  <div className="qibi-rel-calls">
                    {rel.callFromTo ? <span>{rel.fromName} → {rel.toName}：<b>「{rel.callFromTo}」</b></span> : null}
                    {rel.callToFrom ? <span>{rel.toName} → {rel.fromName}：<b>「{rel.callToFrom}」</b></span> : null}
                  </div>
                )}
                {rel.note ? <p className="qibi-entry-body">{rel.note}</p> : null}
              </article>
            ))}
          </div>
        </div>
      )}

      {sub === 'snippets' && (
        <div className="qibi-studio-grid">
          <div className="qibi-card">
            <h3>随手记一条灵感 / 好句子</h3>
            <input className="qibi-input" placeholder="标签（如：台词 / 意象 / 结尾）" value={snipForm.tag} disabled={!editable} onChange={e => setSnipForm({ ...snipForm, tag: e.target.value })} />
            <textarea className="qibi-textarea" rows={5} placeholder="睡前冒出来的一句对白、一个眼神、一段景物描写…" value={snipForm.text} disabled={!editable} onChange={e => setSnipForm({ ...snipForm, text: e.target.value })} />
            <div className="qibi-row-end">
              <button type="button" className="qibi-btn primary" disabled={!editable || !snipForm.text.trim()} onClick={addSnippet}><IconPlus size={14} /> 收进灵感箱</button>
            </div>
          </div>
          <div className="qibi-studio-list">
            {snippets.length === 0 ? (
              <div className="qibi-empty-card">灵感箱还空着。平时想到的一句话先丢进来，写到合适章节时一键插入光标处。</div>
            ) : snippets.map(item => (
              <article key={item.id} className="qibi-entry-card">
                <div className="qibi-entry-head">
                  <span className="qibi-chip">{item.tag || '灵感'}</span>
                  <span className="qibi-entry-actions">
                    <button type="button" className="qibi-link-btn" onClick={() => copyText(item.text)}><FallbackCopyIcon size={12} /> 复制</button>
                    {editable && onInsertSnippet && (
                      <button type="button" className="qibi-link-btn" onClick={() => onInsertSnippet(item.text)}>插入正文</button>
                    )}
                    {editable && (
                      <button type="button" className="qibi-icon-btn ghost" onClick={() => onSaveExtras?.({ snippets: snippets.filter(x => x.id !== item.id) })} aria-label="删除"><IconTrash size={13} /></button>
                    )}
                  </span>
                </div>
                <p className="qibi-entry-body">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {sub === 'stats' && (
        <div className="qibi-stats-wrap">
          <div className="qibi-stats-kpis">
            <div className="qibi-card qibi-kpi"><span>本书总字数</span><strong>{heatmap.totalWords.toLocaleString()}</strong></div>
            <div className="qibi-card qibi-kpi"><span>章节均字数</span><strong>{heatmap.avgWords.toLocaleString()}</strong></div>
            <div className="qibi-card qibi-kpi"><span>近 30 天码字</span><strong>{heatmap.last30.toLocaleString()}</strong></div>
            <div className="qibi-card qibi-kpi"><span>连续写作天数</span><strong>{heatmap.streak} 天</strong></div>
          </div>

          <div className="qibi-card">
            <h3>近 12 周写作热力图</h3>
            <p className="qibi-sub">每次在本面板保存新字数后自动记录（只记录每日净增字数，不上传任何正文）。</p>
            <div className="qibi-heatmap" role="img" aria-label="近 12 周写作热力图">
              {heatmap.cells.map(cell => {
                const level = cell.val === 0 ? 0 : Math.min(4, Math.ceil((cell.val / Math.max(500, heatmap.maxDay)) * 4))
                return (
                  <div
                    key={cell.key}
                    className={`qibi-heat-cell l${level}`}
                    title={`${cell.key}：${cell.val} 字`}
                  />
                )
              })}
            </div>
          </div>

          <div className="qibi-card">
            <h3>章节篇幅分布（《{novel?.title || ''}》）</h3>
            {chapters.length === 0 ? (
              <div className="qibi-sub">还没有章节数据。</div>
            ) : (
              <div className="qibi-chapter-bars">
                {chapters.map((ch, idx) => {
                  const pct = Math.max(2, Math.round((Number(ch.wordCount ?? 0) / heatmap.maxChapter) * 100))
                  const mood = extras?.moods?.[String(ch.id)] ? moodById(extras.moods[String(ch.id)]) : null
                  return (
                    <button key={ch.id} type="button" className="qibi-bar-row" onClick={() => onJumpChapter?.(ch.id)}>
                      <span className="qibi-bar-label">
                        第 {idx + 1} 章 {ch.title}
                        {mood ? <em className="qibi-mood-pill" style={{ borderColor: mood.color, color: mood.color }}>{mood.label}</em> : null}
                      </span>
                      <span className="qibi-bar-track"><span className="qibi-bar-fill" style={{ width: `${pct}%` }} /></span>
                      <span className="qibi-bar-num">{Number(ch.wordCount ?? 0).toLocaleString()} 字</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
