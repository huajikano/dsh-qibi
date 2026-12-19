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
