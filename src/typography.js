// Local reading/writing typography preferences for the QiBi prose surface.
// Stored separately from theme colors so theme-check contracts stay untouched.

export const TYPOGRAPHY_KEY = 'qibi:typography:v1'

export const FONT_PRESETS = Object.freeze([
  { id: 'serif', labelKey: 'typoFontSerif', stack: '"Source Han Serif SC", "Noto Serif SC", "STSong", "Songti SC", "Microsoft YaHei", serif' },
  { id: 'kai', labelKey: 'typoFontKai', stack: '"LXGW WenKai", "LXGW WenKai Screen", "Kaiti SC", "STKaiti", "KaiTi", "Noto Serif SC", serif' },
  { id: 'sans', labelKey: 'typoFontSans', stack: '"HarmonyOS Sans SC", "MiSans", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", system-ui, sans-serif' },
  { id: 'system', labelKey: 'typoFontSystem', stack: 'var(--dsw-font-family-sans, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif)' },
])

export const WIDTH_PRESETS = Object.freeze([
  { id: 'narrow', labelKey: 'typoWidthNarrow', value: '38em' },
  { id: 'medium', labelKey: 'typoWidthMedium', value: '48em' },
  { id: 'wide', labelKey: 'typoWidthWide', value: '60em' },
  { id: 'full', labelKey: 'typoWidthFull', value: '100%' },
])

const FONT_IDS = new Set(FONT_PRESETS.map(item => item.id))
const WIDTH_IDS = new Set(WIDTH_PRESETS.map(item => item.id))

export const DEFAULT_TYPOGRAPHY = Object.freeze({
  font: 'serif',
  fontSize: 16,
  lineHeight: 1.9,
  maxWidth: 'medium',
  paper: true,
  dailyGoal: 2000,
  typewriterScroll: false,
  focusModeDim: false,
})

function clampNumber(value, min, max, fallback, step = 1) {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  const clamped = Math.min(max, Math.max(min, num))
  return Math.round(clamped / step) * step
}

export function normalizeTypography(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ...DEFAULT_TYPOGRAPHY }
  const font = FONT_IDS.has(input.font) ? input.font : DEFAULT_TYPOGRAPHY.font
  const maxWidth = WIDTH_IDS.has(input.maxWidth) ? input.maxWidth : DEFAULT_TYPOGRAPHY.maxWidth
  const fontSize = clampNumber(input.fontSize, 13, 22, DEFAULT_TYPOGRAPHY.fontSize, 1)
  const lineHeight = Number(clampNumber(input.lineHeight, 1.5, 2.3, DEFAULT_TYPOGRAPHY.lineHeight, 0.1).toFixed(1))
  const paper = typeof input.paper === 'boolean' ? input.paper : DEFAULT_TYPOGRAPHY.paper
  const dailyGoal = clampNumber(input.dailyGoal, 0, 100000, DEFAULT_TYPOGRAPHY.dailyGoal, 100)
  const typewriterScroll = typeof input.typewriterScroll === 'boolean' ? input.typewriterScroll : DEFAULT_TYPOGRAPHY.typewriterScroll
  const focusModeDim = typeof input.focusModeDim === 'boolean' ? input.focusModeDim : DEFAULT_TYPOGRAPHY.focusModeDim
  return { font, fontSize, lineHeight, maxWidth, paper, dailyGoal, typewriterScroll, focusModeDim }
}

export function readTypography(storage) {
  try {
    const target = storage === undefined ? globalThis.localStorage : storage
    const raw = target?.getItem(TYPOGRAPHY_KEY)
    if (typeof raw === 'string') return normalizeTypography(JSON.parse(raw))
  } catch {
    // Fall back to defaults when storage is unavailable or corrupt.
  }
  return { ...DEFAULT_TYPOGRAPHY }
}

export function saveTypography(value, storage) {
  const typography = normalizeTypography(value)
  try {
    const target = storage === undefined ? globalThis.localStorage : storage
    target.setItem(TYPOGRAPHY_KEY, JSON.stringify(typography))
    return { saved: true, typography }
  } catch {
    return { saved: false, typography }
  }
}

export function typographyVariables(typography) {
  const t = normalizeTypography(typography)
  const font = FONT_PRESETS.find(item => item.id === t.font) ?? FONT_PRESETS[0]
  const width = WIDTH_PRESETS.find(item => item.id === t.maxWidth) ?? WIDTH_PRESETS[1]
  return {
    '--qibi-prose-font': font.stack,
    '--qibi-prose-size': `${t.fontSize}px`,
    '--qibi-prose-line': String(t.lineHeight),
    '--qibi-prose-width': width.value,
  }
}
