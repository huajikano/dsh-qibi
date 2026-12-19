import React, { useMemo } from 'react'
import { computeLineDiff, diffStats } from './diff.js'
import { groupDiffHunks } from './prose-tools.js'

/** Inline line-by-line diff viewer with optional hunk-level accept/reject controls. */
export default function DiffView({
  before = '',
  after = '',
  t = key => key,
  className = '',
  maxUnchanged = 3,
  selectable = false,
  selectedHunks = null,
  onToggleHunk = null,
}) {
  const ops = useMemo(() => computeLineDiff(before, after), [before, after])
  const stats = useMemo(() => diffStats(ops), [ops])
  const hunks = useMemo(() => groupDiffHunks(ops), [ops])
  const opToHunk = useMemo(() => {
    const map = new Map()
    for (const h of hunks) {
      for (let i = h.start; i <= h.end; i += 1) map.set(i, h.id)
    }
    return map
  }, [hunks])
  const hasChange = stats.added > 0 || stats.removed > 0

  // Collapse long unchanged stretches so the author sees changes right away.
  const displayRows = useMemo(() => {
    if (!hasChange) return ops.map((op, index) => ({ ...op, key: `eq-${index}`, hunkId: null, isHunkStart: false }))
    const keep = new Array(ops.length).fill(false)
    ops.forEach((op, idx) => {
      if (op.type !== 'equal') {
        const from = Math.max(0, idx - maxUnchanged)
        const to = Math.min(ops.length - 1, idx + maxUnchanged)
        for (let k = from; k <= to; k += 1) keep[k] = true
      }
    })
    const rows = []
    let skipped = 0
    let seenHunk = -1
    for (let idx = 0; idx < ops.length; idx += 1) {
      if (keep[idx]) {
        if (skipped > 0) {
          rows.push({ type: 'skip', count: skipped, key: `skip-${idx}` })
          skipped = 0
        }
        const hunkId = opToHunk.has(idx) ? opToHunk.get(idx) : null
        const isHunkStart = hunkId !== null && hunkId !== seenHunk
        if (hunkId !== null) seenHunk = hunkId
        rows.push({ ...ops[idx], key: `op-${idx}`, hunkId, isHunkStart })
      } else {
        skipped += 1
      }
    }
    if (skipped > 0) rows.push({ type: 'skip', count: skipped, key: 'skip-end' })
    return rows
  }, [ops, hasChange, maxUnchanged, opToHunk])

  const selectedCount = selectedHunks instanceof Set ? selectedHunks.size : hunks.length

  return (
    <div className={`qibi-diff${className ? ` ${className}` : ''}`}>
      <div className="qibi-diff-summary">
        {hasChange ? (
          <>
            <span className="qibi-diff-stat add">+{stats.added}</span>
            <span className="qibi-diff-stat remove">-{stats.removed}</span>
            <span className="qibi-sub">{t('diffLinesSummary')}</span>
            {selectable && hunks.length > 0 && (
              <span className="qibi-sub qibi-diff-hunk-count">{`已选 ${selectedCount}/${hunks.length} 处`}</span>
            )}
          </>
        ) : (
          <span className="qibi-sub">{t('diffNoChanges')}</span>
        )}
      </div>
      <div className="qibi-diff-body" role="region" aria-label={t('diffCompare')}>
        {displayRows.map(row => {
          if (row.type === 'skip') {
            return <div key={row.key} className="qibi-diff-skip">{t('diffSkipped').replace('{n}', String(row.count))}</div>
          }
          const accepted = !selectable || row.hunkId === null || !(selectedHunks instanceof Set) || selectedHunks.has(row.hunkId)
          const marker = row.type === 'add' ? '+' : row.type === 'remove' ? '−' : ' '
          return (
            <React.Fragment key={row.key}>
              {selectable && row.isHunkStart && (
                <div className={`qibi-diff-hunk-bar${accepted ? ' on' : ' off'}`}>
                  <button
                    type="button"
                    className={`qibi-diff-hunk-toggle${accepted ? ' on' : ''}`}
                    onClick={() => onToggleHunk?.(row.hunkId)}
                    aria-pressed={accepted}
                  >
                    {accepted ? `✓ 采纳改动 #${row.hunkId + 1}` : `× 保留原文 #${row.hunkId + 1}`}
                  </button>
                </div>
              )}
              <div className={`qibi-diff-line ${row.type}${!accepted && row.hunkId !== null ? ' rejected' : ''}`}>
                <span className="qibi-diff-gutter" aria-hidden="true">{marker}</span>
                <span className="qibi-diff-text">{row.text || ' '}</span>
              </div>
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}
