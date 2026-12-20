/**
 * Zero-dependency DOCX and EPUB 3.0 builders powered by `fflate`.
 */
import { zipSync, strToU8 } from 'fflate'

function escapeXml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
}

function paragraphXml(text, style = '') {
  const pPr = style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : ''
  const run = text
    ? `<w:r><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`
    : '<w:r><w:t xml:space="preserve"> </w:t></w:r>'
  return `<w:p>${pPr}${run}</w:p>`
}

/** Build a valid minimal `.docx` archive returning a Buffer. */
export function buildDocx({ novel, chapters, hasVolume }) {
  const body = []
  body.push(paragraphXml(String(novel.title ?? ''), 'Title'))
  const meta = [novel.author ? `作者：${novel.author}` : '', novel.genre, novel.status].filter(Boolean).join(' · ')
  if (meta) body.push(paragraphXml(meta, 'Subtitle'))
  if (novel.intro) {
    for (const line of String(novel.intro).split(/\r?\n/)) body.push(paragraphXml(line))
  }
  let lastVolume = null
  for (const ch of chapters) {
    if (hasVolume && ch.volume_title && ch.volume_id !== lastVolume) {
      lastVolume = ch.volume_id
      body.push(paragraphXml(String(ch.volume_title), 'Heading1'))
    }
    body.push(paragraphXml(String(ch.title ?? ''), 'Heading2'))
    for (const line of String(ch.content ?? '').split(/\r?\n/)) {
      body.push(paragraphXml(line))
    }
  }
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body>
</w:document>`
  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="24"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:pPr><w:jc w:val="center"/><w:spacing w:after="240"/></w:pPr><w:rPr><w:b/><w:sz w:val="40"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:pPr><w:jc w:val="center"/><w:spacing w:after="360"/></w:pPr><w:rPr><w:color w:val="666666"/><w:sz w:val="22"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:spacing w:before="360" w:after="160"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:pPr><w:spacing w:before="280" w:after="140"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
</w:styles>`
  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`

  return Buffer.from(zipSync({
    '[Content_Types].xml': strToU8(contentTypes),
    '_rels/.rels': strToU8(rels),
    'word/document.xml': strToU8(documentXml),
    'word/styles.xml': strToU8(stylesXml),
    'word/_rels/document.xml.rels': strToU8(docRels),
  }))
}

/** Build a valid minimal EPUB 3.0 archive returning a Buffer (with volume dividers & nested TOC). */
export function buildEpub({ novel, chapters, hasVolume = false }) {
  const uid = `urn:qibi:${encodeURIComponent(String(novel.title ?? 'novel'))}`
  const title = escapeXml(String(novel.title ?? '未命名'))
  const author = escapeXml(String(novel.author ?? ''))
  const modified = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')

  const files = {
    'mimetype': [strToU8('application/epub+zip'), { level: 0 }],
    'META-INF/container.xml': strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>`),
    'OEBPS/style.css': strToU8('body{font-family:serif;line-height:1.9;margin:1.2em}h1,h2{text-align:center}.vol-page{margin-top:30vh;text-align:center;letter-spacing:.12em}p{text-indent:2em;margin:.55em 0}'),
  }
  const manifest = [
    '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
    '<item id="css" href="style.css" media-type="text/css"/>',
  ]
  const spine = []
  const navParts = []
  let openVol = null
  let volCount = 0

  chapters.forEach((ch, idx) => {
    const volKey = hasVolume && ch.volume_title ? String(ch.volume_id ?? ch.volume_title) : null
    if (volKey && volKey !== openVol) {
      if (openVol !== null) navParts.push('</ol></li>')
      openVol = volKey
      volCount += 1
      const volFile = `vol${volCount}.xhtml`
      const volTitle = escapeXml(String(ch.volume_title))
      files[`OEBPS/${volFile}`] = strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="zh-CN" lang="zh-CN">
<head><meta charset="utf-8"/><title>${volTitle}</title><link rel="stylesheet" href="style.css"/></head>
<body><h1 class="vol-page">${volTitle}</h1></body></html>`)
      manifest.push(`<item id="v${volCount}" href="${volFile}" media-type="application/xhtml+xml"/>`)
      spine.push(`<itemref idref="v${volCount}"/>`)
      navParts.push(`<li><a href="${volFile}">${volTitle}</a><ol>`)
    } else if (!volKey && openVol !== null) {
      navParts.push('</ol></li>')
      openVol = null
    }
    const file = `ch${idx + 1}.xhtml`
    const chTitle = escapeXml(String(ch.title ?? `第${idx + 1}章`))
    const paras = String(ch.content ?? '')
      .split(/\r?\n/)
      .filter(line => line.trim().length > 0)
      .map(line => `<p>${escapeXml(line.trim())}</p>`)
      .join('\n')
    files[`OEBPS/${file}`] = strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="zh-CN" lang="zh-CN">
<head><meta charset="utf-8"/><title>${chTitle}</title><link rel="stylesheet" href="style.css"/></head>
<body><h2>${chTitle}</h2>\n${paras}\n</body></html>`)
    manifest.push(`<item id="c${idx + 1}" href="${file}" media-type="application/xhtml+xml"/>`)
    spine.push(`<itemref idref="c${idx + 1}"/>`)
    navParts.push(`<li><a href="${file}">${chTitle}</a></li>`)
  })
  if (openVol !== null) navParts.push('</ol></li>')

  files['OEBPS/nav.xhtml'] = strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="zh-CN" lang="zh-CN">
<head><meta charset="utf-8"/><title>${title}</title></head>
<body><nav epub:type="toc"><h1>${title}</h1><ol>${navParts.join('')}</ol></nav></body></html>`)

  files['OEBPS/content.opf'] = strToU8(`<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">${escapeXml(uid)}</dc:identifier>
    <dc:title>${title}</dc:title>
    ${author ? `<dc:creator>${author}</dc:creator>` : ''}
    <dc:language>zh-CN</dc:language>
    <meta property="dcterms:modified">${modified}</meta>
  </metadata>
  <manifest>${manifest.join('\n')}</manifest>
  <spine>${spine.join('\n')}</spine>
</package>`)

  return Buffer.from(zipSync(files))
}
