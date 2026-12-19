/**
 * 蒸馏作者的素材解析器。
 *
 * - 支持 TXT / Markdown / HTML / JSON / EPUB；
 * - 文本编码优先识别 BOM / UTF-8，其余在 GB18030 / GBK / Big5 / UTF-16LE 之间打分择优；
 * - 清洗零宽字符、强特征广告行与噪声空行（避免误删现代/都市题材正文）；
 * - 按「第 N 章」等标题切章，找不到时按 3000~4000 字左右切节（兼容单换行文本）；
 * - 超过 20 万字的材料做代表性抽样（头 / 中 / 尾）；
 * - EPUB 解析限制条目数与解压体积，并兼容任意属性顺序和非法 percent 编码。
 *
 * 全部在 Host 的 Node 里执行，不把文件内容送进浏览器。
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { isUtf8 } from 'node:buffer'
import { Unzip, UnzipInflate, strFromU8 } from 'fflate'
import iconv from 'iconv-lite'

const MAX_SOURCE_BYTES = 100 * 1024 * 1024
const MAX_EPUB_UNCOMPRESSED_BYTES = 200 * 1024 * 1024
const MAX_EPUB_ENTRY_BYTES = 20 * 1024 * 1024
const MAX_EPUB_ENTRIES = 2000
const MAX_SAMPLE_CHARS = 200_000

const CHAPTER_PATTERNS = [
  /^第[零一二三四五六七八九十百千万]+[章节卷篇部].*$/m,
  /^第\d+[章节卷篇部].*$/m,
  /^Chapter\s+\d+.*$/im,
  /^Part\s+\d+.*$/im,
  /^Section\s+\d+.*$/im,
  /^【[一二三四五六七八九十\d]+】.*$/m,
]

/** 解码文本：优先识别 BOM，合法 UTF-8 直接用；其余在常见中文编码之间按 CJK 命中与替换符数量打分。 */
function decodeText(buffer) {
  if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xfe) {
    return iconv.decode(buffer.subarray(2), 'utf-16le').replace(/^\uFEFF/, '')
  }
  if (buffer.length >= 2 && buffer[0] === 0xfe && buffer[1] === 0xff) {
    return iconv.decode(buffer.subarray(2), 'utf-16be').replace(/^\uFEFF/, '')
  }
  if (isUtf8(buffer)) return buffer.toString('utf8').replace(/^\uFEFF/, '')
  const candidates = ['gb18030', 'gbk', 'big5', 'utf-16le']
  let best = ''
  let bestScore = Number.NEGATIVE_INFINITY
  for (const encoding of candidates) {
    if (!iconv.encodingExists(encoding)) continue
    const text = iconv.decode(buffer, encoding)
    const replacement = (text.match(/\uFFFD/g) || []).length
    const cjk = (text.match(/[\u3400-\u9FFF]/g) || []).length
    // utf-16le 很少产出 U+FFFD，因此对异常控制字符与孤立代理项额外扣分，避免压过 GBK/GB18030。
    const badCtrl = (text.match(/[\x00-\x08\x0b\x0c\x0e-\x1f\uD800-\uDFFF]/g) || []).length
    const score = cjk * 3 - replacement * 20 - badCtrl * 12 - Math.abs(text.length - buffer.length) * 0.001
    if (score > bestScore) {
      best = text
      bestScore = score
    }
  }
  return best.replace(/^\uFEFF/, '')
}

/** 清洗正文：统一换行、去零宽字符与强广告行、收敛空行。 */
function cleanText(text) {
  const lines = text
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200B\u200C\u200D\uFEFF\u00AD\u200E\u200F\u202A-\u202E]/g, '')
    .replace(/\u3000/g, ' ')
    .split('\n')
  const output = []
  let previousEmpty = false
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) {
      if (output.length && !previousEmpty) output.push('')
      previousEmpty = true
      continue
    }
    previousEmpty = false
    const hasUrl = /(?:https?:\/\/|www\.)\S+/i.test(line)
    const adWords = (line.match(/广告|推广|赞助|点击|下载|APP|关注|公众号/g) || []).length
    const strongPromo = /(?:扫码关注|加微|V信|免费阅读全文|最新章节请到|本章未完.*点击)/i.test(line)
    if ((hasUrl && adWords > 0) || strongPromo || (adWords >= 3 && line.length <= 60)) continue
    if (line.length < 5 && /^[\d\-*#@!?。，、]+$/.test(line)) continue
    output.push(line)
  }
  return output.join('\n').trim()
}

/** 按章节标题或 3000~4000 字一段切分（兼容只有单换行的超长文本）。 */
function chapterRanges(text) {
  let matches = []
  for (const pattern of CHAPTER_PATTERNS) {
    const found = []
    const re = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`)
    for (const match of text.matchAll(re)) {
      if (match.index !== undefined) found.push({ index: match.index, title: match[0].trim() })
    }
    if (found.length > matches.length) matches = found
  }
  if (matches.length >= 3) {
    return matches.map((match, index) => {
      const next = matches[index + 1]?.index ?? text.length
      const lineEnd = text.indexOf('\n', match.index)
      return { title: match.title, start: lineEnd < 0 ? next : lineEnd + 1, end: next }
    })
  }
  const splitter = text.includes('\n\n') ? /\n{2,}/ : /\n/
  const paragraphs = text.split(splitter).filter(Boolean)
  const ranges = []
  let cursor = 0
  let start = 0
  let length = 0
  let number = 1
  const pushSliced = (rangeStart, rangeEnd) => {
    let pos = rangeStart
    while (pos < rangeEnd) {
      const next = Math.min(rangeEnd, pos + 4000)
      ranges.push({ title: `第${number++}节`, start: pos, end: next })
      pos = next
    }
  }
  for (const paragraph of paragraphs) {
    const index = text.indexOf(paragraph, cursor)
    if (index < 0) continue
    cursor = index + paragraph.length
    if (length > 3000 && start < index) {
      if (index - start > 12_000) pushSliced(start, index)
      else ranges.push({ title: `第${number++}节`, start, end: index })
      start = index
      length = 0
    }
    length += paragraph.length
  }
  if (start < text.length) {
    if (text.length - start > 12_000) pushSliced(start, text.length)
    else ranges.push({ title: `第${number}节`, start, end: text.length })
  }
  return ranges
}

/** 超过上限时取头 / 中 / 尾的代表性样本；首块超限也保底截断而非返回空串。 */
function representativeSample(text, ranges) {
  if (text.length <= MAX_SAMPLE_CHARS) return text
  const selected = new Set()
  const head = Math.min(3, ranges.length)
  for (let i = 0; i < head; i += 1) selected.add(i)
  for (let i = 0; i < 3; i += 1) selected.add(Math.max(0, ranges.length - 1 - i))
  const middleStart = head
  const middleEnd = Math.max(middleStart, ranges.length - 3)
  const middleCount = Math.max(1, Math.floor(MAX_SAMPLE_CHARS / 6000))
  for (let i = 0; i < middleCount; i += 1) {
    const ratio = middleCount === 1 ? 0.5 : i / (middleCount - 1)
    selected.add(Math.min(middleEnd - 1, middleStart + Math.floor((middleEnd - middleStart - 1) * ratio)))
  }
  let result = ''
  for (const index of [...selected].sort((a, b) => a - b)) {
    const range = ranges[index]
    if (!range) continue
    const body = text.slice(range.start, range.end).trim()
    if (!body) continue
    const chunk = `## ${range.title}\n\n${body}\n\n`
    if (result.length + chunk.length > MAX_SAMPLE_CHARS) {
      if (!result) result = chunk.slice(0, MAX_SAMPLE_CHARS)
      break
    }
    result += chunk
  }
  return (result || text).slice(0, MAX_SAMPLE_CHARS)
}

function stripHtml(html) {
  const heading = html.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i)?.[1] || ''
  const title = heading.replace(/<[^>]+>/g, '').replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, entity => ({
    '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'",
  }[entity] || entity)).trim()
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>(?=.)/gi, '\n')
    .replace(/<\/p>|<\/div>|<\/section>|<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
  return { title, text: cleanText(text) }
}

function safeDecodeHref(href) {
  const clean = String(href ?? '').split('#')[0].split('?')[0]
  try { return decodeURIComponent(clean) } catch { return clean }
}

function parseAttributes(tag) {
  const attrs = {}
  for (const match of tag.matchAll(/\b([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? ''
  }
  return attrs
}

/** True streaming ZIP extraction: counts actual emitted bytes so forged ZIP headers cannot bypass caps. */
function extractEpubEntries(buffer) {
  const files = {}
  let entryCount = 0
  let totalBytes = 0
  let fatalError = null
  const unzip = new Unzip(file => {
    if (fatalError) return
    if (!/\.(?:xml|opf|x?html?|htm)$/i.test(file.name)) return
    entryCount += 1
    if (entryCount > MAX_EPUB_ENTRIES) {
      fatalError = new Error('EPUB 内文件数量过多，已拒绝解压')
      return
    }
    const chunks = []
    let entryBytes = 0
    file.ondata = (err, chunk, final) => {
      if (fatalError) return
      if (err) { fatalError = err; return }
      if (chunk?.length) {
        entryBytes += chunk.length
        totalBytes += chunk.length
        if (entryBytes > MAX_EPUB_ENTRY_BYTES) {
          fatalError = new Error(`EPUB 单个文件超过 20MB 上限：${file.name}`)
          file.terminate?.()
          return
        }
        if (totalBytes > MAX_EPUB_UNCOMPRESSED_BYTES) {
          fatalError = new Error('EPUB 解压体积超过 200MB 上限，已拒绝解压')
          file.terminate?.()
          return
        }
        chunks.push(chunk)
      }
      if (final && !fatalError) {
        const merged = new Uint8Array(entryBytes)
        let offset = 0
        for (const part of chunks) { merged.set(part, offset); offset += part.length }
        files[file.name] = merged
      }
    }
    file.start()
  })
  unzip.register(UnzipInflate)
  const raw = new Uint8Array(buffer)
  const chunkSize = 64 * 1024
  for (let offset = 0; offset < raw.length; offset += chunkSize) {
    if (fatalError) throw fatalError
    const end = Math.min(raw.length, offset + chunkSize)
    unzip.push(raw.subarray(offset, end), end === raw.length)
  }
  if (fatalError) throw fatalError
  return files
}

function parseEpub(buffer) {
  const files = extractEpubEntries(buffer)
  const read = name => (files[name] ? strFromU8(files[name]) : '')
  const container = read('META-INF/container.xml')
  const rootfile = container.match(/full-path=["']([^"']+)["']/i)?.[1] || 'OEBPS/content.opf'
  const rootDir = path.posix.dirname(rootfile)
  const opf = read(rootfile)
  const manifest = new Map()
  for (const match of opf.matchAll(/<item\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0])
    if (!attrs.id || !attrs.href) continue
    manifest.set(attrs.id, path.posix.normalize(path.posix.join(rootDir, safeDecodeHref(attrs.href))))
  }
  const ordered = []
  for (const match of opf.matchAll(/<itemref\b[^>]*>/gi)) {
    const attrs = parseAttributes(match[0])
    const href = attrs.idref ? manifest.get(attrs.idref) : null
    if (href) ordered.push(href)
  }
  const candidates = ordered.length ? ordered : Object.keys(files).filter(name => /\.(x?html?|htm)$/i.test(name)).sort()
  const chapters = []
  for (const name of candidates) {
    const raw = read(name)
    if (!raw) continue
    const parsed = stripHtml(raw)
    if (!parsed.text && !parsed.title) continue
    chapters.push(`第${chapters.length + 1}章${parsed.title ? ` ${parsed.title}` : ''}\n${parsed.text}`)
  }
  return chapters.join('\n\n')
}

/** 解析一份素材文件，返回全文、样本、字数与章节数。 */
export async function parseSourceFile(filePath, format) {
  const buffer = await fs.readFile(filePath)
  if (buffer.length > MAX_SOURCE_BYTES) throw new Error('单个材料不能超过 100MB')
  const raw = String(format).toLowerCase() === 'epub' ? parseEpub(buffer) : decodeText(buffer)
  const text = cleanText(raw)
  const ranges = chapterRanges(text)
  return { text, sample: representativeSample(text, ranges), chars: text.length, chapters: ranges.length }
}

export function sourceSampleLimit() {
  return MAX_SAMPLE_CHARS
}
