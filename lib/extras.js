/**
 * Plugin-local companion metadata (`dataDir/qibi-extras.json`).
 *
 * Strictly separate from `novelforge.db` so we NEVER alter, migrate, or add
 * columns to an author's existing QiBi database. Created only on explicit write.
 */
import fs from 'node:fs'
import path from 'node:path'

const FILE_NAME = 'qibi-extras.json'
const EMPTY_NOVEL = () => ({
  genreProfile: 'auto',
  authorRules: '',
  styleWhitelist: [],
  customStateLabels: {},
  customMoods: [],
  codexCategories: [],
  factions: [],
  locations: [],
  moods: {},
  annotations: {},
  snippets: [],
  codex: [],
  timeline: [],
  relationships: [],
  writingLog: {},
})

function safeRead(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8')
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed
  } catch { /* missing or unreadable file starts empty */ }
  return { version: 1, scopes: {} }
}

function normalizeArray(value, max = 500) {
  return Array.isArray(value) ? value.slice(0, max) : []
}

function normalizeRecord(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
}

function normalizeStringList(value, max = 200, maxLen = 40) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const out = []
  for (const raw of value) {
    const item = typeof raw === 'string' ? raw.trim().slice(0, maxLen) : ''
    if (!item || seen.has(item)) continue
    seen.add(item)
    out.push(item)
    if (out.length >= max) break
  }
  return out
}

function normalizeLabelMap(value) {
  const src = normalizeRecord(value)
  const allowedKeys = new Set(['location', 'realm', 'inventory', 'statusEffects', 'recentEvents', 'keyRelationships', 'notes'])
  const out = {}
  for (const [k, v] of Object.entries(src)) {
    if (!allowedKeys.has(k) || typeof v !== 'string') continue
    const trimmed = v.trim().slice(0, 24)
    if (trimmed) out[k] = trimmed
  }
  return out
}

export function normalizeExtras(input) {
  const src = normalizeRecord(input)
  const allowedProfiles = new Set(['auto', 'freeform', 'general', 'xianxia', 'romance', 'historical', 'mystery', 'literary'])
  return {
    genreProfile: allowedProfiles.has(src.genreProfile) ? src.genreProfile : 'auto',
    authorRules: typeof src.authorRules === 'string' ? src.authorRules.slice(0, 6000) : '',
    styleWhitelist: normalizeStringList(src.styleWhitelist, 200, 40),
    customStateLabels: normalizeLabelMap(src.customStateLabels),
    customMoods: normalizeStringList(src.customMoods, 40, 16),
    codexCategories: normalizeStringList(src.codexCategories, 40, 20),
    factions: normalizeArray(src.factions, 200),
    locations: normalizeArray(src.locations, 300),
    moods: normalizeRecord(src.moods),
    annotations: normalizeRecord(src.annotations),
    snippets: normalizeArray(src.snippets, 500),
    codex: normalizeArray(src.codex, 500),
    timeline: normalizeArray(src.timeline, 500),
    relationships: normalizeArray(src.relationships, 500),
    writingLog: normalizeRecord(src.writingLog),
  }
}

export class QibiExtras {
  constructor(store) {
    this.store = store
  }

  get filePath() {
    return path.join(this.store.dataDir, FILE_NAME)
  }

  #scopeKey(novelId) {
    const userId = this.store.user()?.id ?? 0
    return `${userId}:${Number(novelId)}`
  }

  read(novelId) {
    if (novelId == null || !Number.isFinite(Number(novelId))) return EMPTY_NOVEL()
    const doc = safeRead(this.filePath)
    const entry = doc.scopes?.[this.#scopeKey(novelId)]
    return entry ? normalizeExtras(entry) : EMPTY_NOVEL()
  }

  save(novelId, patch, ErrorType) {
    if (!this.store.writable) {
      throw new ErrorType('READ_ONLY', '当前为只读模式，无法保存扩展笔记与设定。')
    }
    const id = Number(novelId)
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw new ErrorType('BAD_ARGUMENT', '缺少有效的 novelId')
    }
    this.store.chapters(id) // verifies ownership
    const dir = path.dirname(this.filePath)
    fs.mkdirSync(dir, { recursive: true })
    const doc = safeRead(this.filePath)
    if (!doc.scopes || typeof doc.scopes !== 'object') doc.scopes = {}
    const key = this.#scopeKey(id)
    const current = doc.scopes[key] ? normalizeExtras(doc.scopes[key]) : EMPTY_NOVEL()
    const next = normalizeExtras({ ...current, ...normalizeRecord(patch) })
    doc.version = 1
    doc.scopes[key] = next
    const tmp = `${this.filePath}.tmp-${process.pid}-${Date.now()}`
    try {
      fs.writeFileSync(tmp, JSON.stringify(doc, null, 2), 'utf8')
      fs.renameSync(tmp, this.filePath)
    } catch (error) {
      try { fs.rmSync(tmp, { force: true }) } catch { /* ignore */ }
      throw error
    }
    return next
  }

  search(novelId, query) {
    const q = String(query ?? '').trim().toLowerCase()
    if (!q || novelId == null) return []
    const data = this.read(novelId)
    const hits = []
    for (const item of data.factions) {
      const hay = `${item.name ?? ''} ${item.stance ?? ''} ${item.leader ?? ''} ${item.territory ?? ''} ${item.members ?? ''} ${item.relations ?? ''} ${item.note ?? ''}`.toLowerCase()
      if (hay.includes(q)) hits.push({ kind: 'faction', title: `势力 · ${item.name}`, snippet: [item.stance, item.leader ? `首领：${item.leader}` : '', item.territory ? `地盘：${item.territory}` : '', item.note].filter(Boolean).join(' · ').slice(0, 140) })
      if (hits.length >= 20) return hits
    }
    for (const item of data.locations) {
      const hay = `${item.region ?? ''} ${item.name ?? ''} ${item.direction ?? ''} ${item.faction ?? ''} ${item.neighbors ?? ''} ${item.feature ?? ''}`.toLowerCase()
      if (hay.includes(q)) hits.push({ kind: 'location', title: `地图 · ${item.region ? `${item.region}/` : ''}${item.name}`, snippet: [item.direction, item.faction ? `归属：${item.faction}` : '', item.neighbors ? `相邻：${item.neighbors}` : '', item.feature].filter(Boolean).join(' · ').slice(0, 140) })
      if (hits.length >= 20) return hits
    }
    for (const item of data.codex) {
      const hay = `${item.category ?? ''} ${item.title ?? ''} ${item.aliases ?? ''} ${item.content ?? ''}`.toLowerCase()
      if (hay.includes(q)) hits.push({ kind: 'codex', title: `${item.category || '设定'} · ${item.title}`, snippet: String(item.content ?? '').slice(0, 140) })
      if (hits.length >= 20) return hits
    }
    for (const item of data.relationships) {
      const hay = `${item.fromName ?? ''} ${item.toName ?? ''} ${item.stage ?? ''} ${item.callFromTo ?? ''} ${item.callToFrom ?? ''} ${item.note ?? ''}`.toLowerCase()
      if (hay.includes(q)) hits.push({ kind: 'relationship', title: `${item.fromName} ⇄ ${item.toName}`, snippet: [item.stage, item.callFromTo ? `称「${item.callFromTo}」` : '', item.callToFrom ? `回「${item.callToFrom}」` : '', item.note].filter(Boolean).join(' · ').slice(0, 140) })
      if (hits.length >= 20) return hits
    }
    for (const item of data.timeline) {
      const hay = `${item.strand ?? ''} ${item.dateLabel ?? ''} ${item.title ?? ''} ${item.detail ?? ''}`.toLowerCase()
      if (hay.includes(q)) hits.push({ kind: 'timeline', title: `${item.strand ? `[${item.strand}] ` : ''}${item.dateLabel || ''} ${item.title}`, snippet: String(item.detail ?? '').slice(0, 140) })
      if (hits.length >= 20) return hits
    }
    for (const item of data.snippets) {
      const hay = `${item.tag ?? ''} ${item.text ?? ''}`.toLowerCase()
      if (hay.includes(q)) hits.push({ kind: 'snippet', title: `灵感 · ${item.tag || '随记'}`, snippet: String(item.text ?? '').slice(0, 140) })
      if (hits.length >= 20) return hits
    }
    for (const [cid, list] of Object.entries(data.annotations ?? {})) {
      if (!Array.isArray(list)) continue
      for (const note of list) {
        if (String(note?.text ?? '').toLowerCase().includes(q)) {
          hits.push({ kind: 'annotation', chapterId: Number(cid), title: `章内批注`, snippet: String(note.text ?? '').slice(0, 140) })
          if (hits.length >= 20) return hits
        }
      }
    }
    return hits
  }

  deleteNovel(novelId) {
    if (!fs.existsSync(this.filePath)) return
    try {
      const doc = safeRead(this.filePath)
      const key = this.#scopeKey(novelId)
      if (!doc.scopes || !(key in doc.scopes)) return
      delete doc.scopes[key]
      const tmp = `${this.filePath}.tmp-${process.pid}-${Date.now()}`
      fs.writeFileSync(tmp, JSON.stringify(doc, null, 2), 'utf8')
      fs.renameSync(tmp, this.filePath)
    } catch { /* non-fatal cleanup */ }
  }
}
