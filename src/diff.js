// Pure line-level diff and prose stats helpers (zero dependencies).

function splitLines(text) {
  const normalized = String(text ?? '').replace(/\r\n/g, '\n')
  return normalized === '' ? [] : normalized.split('\n')
}

/**
 * Compute line-level diff operations between `before` and `after`.
 * Falls back to prefix/suffix trimming when the matrix would exceed 250k cells
 * so long chapters never freeze the editor UI.
 */
export function computeLineDiff(before, after) {
  const a = splitLines(before)
  const b = splitLines(after)
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1
  let endA = a.length
  let endB = b.length
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA -= 1
    endB -= 1
  }

  const head = a.slice(0, start).map(text => ({ type: 'equal', text }))
  const tail = a.slice(endA).map(text => ({ type: 'equal', text }))
  const midA = a.slice(start, endA)
  const midB = b.slice(start, endB)

  if (midA.length === 0 && midB.length === 0) return head
  if (midA.length * midB.length > 250_000) {
    return [
      ...head,
      ...midA.map(text => ({ type: 'remove', text })),
      ...midB.map(text => ({ type: 'add', text })),
      ...tail,
    ]
  }

  const n = midA.length
  const m = midB.length
  const width = m + 1
  const dp = new Uint32Array((n + 1) * width)
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      if (midA[i] === midB[j]) dp[i * width + j] = dp[(i + 1) * width + (j + 1)] + 1
      else {
        const down = dp[(i + 1) * width + j]
        const right = dp[i * width + (j + 1)]
        dp[i * width + j] = down >= right ? down : right
      }
    }
  }

  const middle = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (midA[i] === midB[j]) {
      middle.push({ type: 'equal', text: midA[i] })
      i += 1
      j += 1
    } else if (dp[(i + 1) * width + j] >= dp[i * width + (j + 1)]) {
      middle.push({ type: 'remove', text: midA[i] })
      i += 1
    } else {
      middle.push({ type: 'add', text: midB[j] })
      j += 1
    }
  }
  while (i < n) { middle.push({ type: 'remove', text: midA[i] }); i += 1 }
  while (j < m) { middle.push({ type: 'add', text: midB[j] }); j += 1 }
  return [...head, ...middle, ...tail]
}

export function diffStats(ops) {
  let added = 0
  let removed = 0
  for (const op of ops) {
    if (op.type === 'add') added += 1
    else if (op.type === 'remove') removed += 1
  }
  return { added, removed }
}

/** Richer live word stats for the editor status bar. */
export function countProseStats(text, selectedText = '') {
  const value = String(text ?? '')
  const noSpace = value.replace(/\s/g, '').length
  const cjk = (value.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? []).length
  const paragraphs = value.split(/\r?\n/).filter(line => line.trim().length > 0).length
  const readMinutes = noSpace > 0 ? Math.max(1, Math.round(noSpace / 450)) : 0
  const selected = String(selectedText ?? '').replace(/\s/g, '').length
  return { total: value.length, charsNoSpace: noSpace, cjk, paragraphs, readMinutes, selected }
}
