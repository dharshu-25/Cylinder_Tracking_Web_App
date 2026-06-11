import { useState } from 'react'
import { Search, Download, Eye, Boxes, Loader2, AlertCircle } from 'lucide-react'
import { PageHeader, Badge } from '../components/ui.jsx'
import { cylinders as cylindersApi } from '../api/keystone.js'
import { useQuery } from '../hooks/useQuery.js'

const FILTERS = ['All', 'Assigned', 'At Outlet', 'Available']

export default function CylinderRegistry() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [brand, setBrand] = useState('All')
  const { data, loading, error } = useQuery(() => cylindersApi.list())
  const cylinders = data || []

  const brands = [...new Set(cylinders.map((c) => c.brand))].filter(Boolean).map((name) => ({ id: name, name }))

  const rows = cylinders.filter((c) => {
    const q = query.toLowerCase()
    const matchQ = !q || c.rfid.toLowerCase().includes(q) || (c.outlet || '').toLowerCase().includes(q)
    const matchS = filter === 'All' || c.status === filter
    const matchB = brand === 'All' || c.brand === brand
    return matchQ && matchS && matchB
  })

  return (
    <>
      <PageHeader
        crumb={<>Operations › Cylinder Registry</>}
        title="Cylinder Registry"
        subtitle={`${cylinders.length} cylinders tracked across all locations`}
        actions={<button className="btn btn-ghost"><Download size={16} /> Export CSV</button>}
      />

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-body" style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="topbar-search" style={{ width: 280 }}>
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search RFID or outlet…" />
          </div>
          <select className="field" style={{ padding: '10px 14px', borderRadius: 10, border: '1.5px solid var(--border)' }} value={brand} onChange={(e) => setBrand(e.target.value)}>
            <option>All</option>
            {brands.map((b) => <option key={b.id}>{b.name}</option>)}
          </select>
          <div className="pill-tabs">
            {FILTERS.map((f) => (
              <button key={f} className={`pill-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>RFID</th><th>Brand</th><th>Agency</th><th>Location</th>
                <th>Tare</th><th>Current Wt</th><th>Remaining Gas</th>
                <th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={9} className="empty-state"><Loader2 size={28} style={{ animation: 'spin 1s linear infinite' }} /><div>Loading cylinders…</div></td></tr>
              )}
              {!loading && rows.map((c) => (
                <tr key={c.id}>
                  <td className="cell-mono">{c.rfid}</td>
                  <td className="cell-strong">{c.brand}</td>
                  <td className="cell-muted">{c.agency}</td>
                  <td>{c.outlet !== '—' ? c.outlet : <span className="cell-muted">Warehouse</span>}</td>
                  <td>{c.tareWeight} kg</td>
                  <td>{c.currentWeight} kg</td>
                  <td>
                    <strong style={{ color: c.remainingGas > 0 ? '#b45309' : '#047857' }}>{c.remainingGas} kg</strong>
                  </td>
                  <td><Badge value={c.status} /></td>
                  <td><div className="row-actions"><button className="edit"><Eye size={15} /></button></div></td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr><td colSpan={9} className="empty-state"><Boxes size={36} /><div>No cylinders match your filters.</div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
