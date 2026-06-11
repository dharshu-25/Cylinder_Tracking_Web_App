import { useState, useEffect } from 'react'
import { Tag, Search, Download, RefreshCw, Loader2, AlertCircle } from 'lucide-react'
import { PageHeader, Badge } from '../components/ui.jsx'
import { rfidHistory } from '../api/keystone.js'
import { useQuery } from '../hooks/useQuery.js'
import { exportToCsv } from '../utils/csv.js'

const EXPORT_COLS = [
  { key: 'rfid', label: 'RFID Number' },
  { key: 'brand', label: 'Brand' },
  { key: 'agency', label: 'Agency' },
  { key: 'outlet', label: 'Outlet' },
  { key: 'assignedDate', label: 'Assigned Date' },
  { key: 'releasedDate', label: 'Released Date' },
  { key: 'status', label: 'Status' },
]

export default function RfidHistory() {
  const [query, setQuery] = useState('')
  const { data, loading, error, refetch } = useQuery(() => rfidHistory.list())

  // Live updates — poll every 15s so actions done on the mobile app appear here.
  useEffect(() => {
    const t = setInterval(refetch, 15000)
    return () => clearInterval(t)
  }, [refetch])

  const all = data || []
  const rows = all.filter((r) => Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(query.toLowerCase())))

  const summary = [
    { label: 'Assigned', n: all.filter((r) => r.status === 'Assigned').length, color: '#3b82f6' },
    { label: 'At Outlet', n: all.filter((r) => r.status === 'At Outlet').length, color: '#10b981' },
    { label: 'Available', n: all.filter((r) => r.status === 'Available').length, color: '#8b5cf6' },
  ]

  return (
    <>
      <PageHeader
        crumb={<>Insights › RFID Assignment</>}
        title="RFID Assignment History"
        subtitle="Live reuse history — updates automatically as cylinders move on web or mobile"
        actions={
          <div className="flex gap-12">
            <button className="btn btn-ghost" onClick={refetch} disabled={loading}>
              {loading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={16} />} Refresh
            </button>
            <button className="btn btn-ghost" onClick={() => exportToCsv(rows, EXPORT_COLS, 'RFID_Assignment_History')} disabled={rows.length === 0}>
              <Download size={16} /> Export
            </button>
          </div>
        }
      />

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="stat-grid">
        {summary.map((s) => (
          <div className="stat-card" style={{ '--accent-color': s.color }} key={s.label}>
            <div className="stat-icon" style={{ background: s.color }}><Tag size={20} /></div>
            <div className="stat-value">{s.n}</div>
            <div className="stat-label">RFID {s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-head">
          <div className="topbar-search" style={{ width: 300 }}>
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search RFID, brand, outlet…" />
          </div>
          <span className="cell-muted" style={{ fontSize: 13 }}>{rows.length} tag(s)</span>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>RFID Number</th><th>Brand</th><th>Agency</th><th>Outlet</th><th>Assigned Date</th><th>Released Date</th><th>Status</th></tr></thead>
            <tbody>
              {loading && all.length === 0 && (
                <tr><td colSpan={7} className="empty-state"><Loader2 size={26} style={{ animation: 'spin 1s linear infinite' }} /><div>Loading…</div></td></tr>
              )}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={7} className="empty-state">No RFID tags found.</td></tr>
              )}
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="cell-mono">{r.rfid}</td>
                  <td className="cell-strong">{r.brand}</td>
                  <td className="cell-muted">{r.agency}</td>
                  <td>{r.outlet}</td>
                  <td className="cell-muted">{r.assignedDate}</td>
                  <td className="cell-muted">{r.releasedDate}</td>
                  <td><Badge value={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
