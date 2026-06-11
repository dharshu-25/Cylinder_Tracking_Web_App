// Client-side CSV export — downloads the given rows as a .csv file.
export function exportToCsv(rows, columns, filename) {
  const escape = (v) => {
    const s = String(v ?? '')
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const headers = columns.map((c) => escape(c.label))
  const lines = [headers.join(',')]
  for (const r of rows) {
    lines.push(columns.map((c) => escape(r[c.key])).join(','))
  }
  const csv = '﻿' + lines.join('\r\n') // BOM for Excel
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
