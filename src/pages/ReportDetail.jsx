import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom'
import {
  ArrowLeft, Download, FileBarChart, Loader2, AlertCircle, FileText, FileSpreadsheet, File,
  Filter as FilterIcon, X,
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts'
import { PageHeader } from '../components/ui.jsx'
import {
  reports as reportsApi, brandResource, agencyResource,
  warehouseResource, outletResource, userResource,
} from '../api/keystone.js'
import { findReport, aggregate, downloadBase64 } from '../data/reports.js'
import { exportToCsv } from '../utils/csv.js'

// Candidate categorical filters — rendered only when the report's rows
// actually contain that column, so each report gets the filters that fit it.
const PICKERS = [
  { key: 'type', label: 'Type' },
  { key: 'brand', label: 'Brand' },
  { key: 'agency', label: 'Agency' },
  { key: 'status', label: 'Status' },
  { key: 'location', label: 'Location' },
  { key: 'from', label: 'From' },
  { key: 'to', label: 'To' },
  { key: 'user', label: 'User' },
  { key: 'reportedBy', label: 'Reported By' },
]

export default function ReportDetail() {
  const { key } = useParams()
  const navigate = useNavigate()
  const report = findReport(key)

  const [allRows, setAllRows] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [exporting, setExporting] = useState(null) // 'CSV' | 'EXCEL' | 'PDF'

  const [showFilter, setShowFilter] = useState(false)
  const [picks, setPicks] = useState({})       // { columnKey: value }
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  // Full master lists so the dropdowns show every option, not just the
  // values that happen to appear in this report's rows.
  const [masters, setMasters] = useState({ brands: [], agencies: [], locations: [], users: [] })
  useEffect(() => {
    Promise.all([
      brandResource.fetch().catch(() => []),
      agencyResource.fetch().catch(() => []),
      warehouseResource.fetch().catch(() => []),
      outletResource.fetch().catch(() => []),
      userResource.fetch().catch(() => []),
    ]).then(([brands, agencies, warehouses, outlets, users]) => setMasters({
      brands: brands.map((b) => b.name),
      agencies: agencies.map((a) => a.name),
      locations: [...warehouses.map((w) => w.name), ...outlets.map((o) => o.name)],
      users: users.map((u) => u.name),
    }))
  }, [])

  useEffect(() => {
    if (!report) return
    let active = true
    setLoading(true); setError(null)
    setPicks({}); setDateFrom(''); setDateTo('')
    reportsApi
      .generate({ reportType: report.reportType, format: 'JSON', filter: report.filter })
      .then((res) => active && setAllRows(res.rows || []))
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false))
    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  const cols = allRows?.length ? Object.keys(allRows[0]) : []
  const hasDate = cols.includes('date')
  const pickers = PICKERS.filter((p) => cols.includes(p.key))
  const distinct = (k) => (allRows || []).map((r) => String(r[k] ?? '')).filter((v) => v !== '')
  // Map a picker column to the master list that fully populates its dropdown.
  const MASTER_FOR = { brand: 'brands', agency: 'agencies', user: 'users', reportedBy: 'users', location: 'locations' }
  const optionsFor = (k) => {
    const master = MASTER_FOR[k] ? masters[MASTER_FOR[k]] : []
    return [...new Set([...master, ...distinct(k)])].sort()
  }

  // Apply all filters client-side → drives table, chart and CSV export.
  const rows = useMemo(() => {
    if (!allRows) return []
    const from = dateFrom ? new Date(dateFrom + 'T00:00:00') : null
    const to = dateTo ? new Date(dateTo + 'T23:59:59') : null
    return allRows.filter((r) => {
      for (const [k, v] of Object.entries(picks)) {
        if (v && String(r[k] ?? '') !== v) return false
      }
      if (from || to) {
        const d = r.date ? new Date(r.date) : null
        if (!d || isNaN(d)) return false
        if (from && d < from) return false
        if (to && d > to) return false
      }
      return true
    })
  }, [allRows, picks, dateFrom, dateTo])

  if (!report) return <Navigate to="/reports" replace />

  const activeFilterCount = Object.values(picks).filter(Boolean).length + (dateFrom ? 1 : 0) + (dateTo ? 1 : 0)
  const clearFilters = () => { setPicks({}); setDateFrom(''); setDateTo('') }

  const doExport = async (format) => {
    setExporting(format)
    try {
      if (format === 'CSV') {
        // CSV mirrors exactly what is filtered on screen.
        exportToCsv(rows, cols.map((c) => ({ key: c, label: c })), report.name.replace(/\s+/g, '_'))
        return
      }
      // Excel / PDF go through the backend; forward the filters the backend supports.
      const filter = {
        ...report.filter,
        ...(picks.status ? { status: picks.status } : {}),
        ...(dateFrom ? { dateFrom } : {}),
        ...(dateTo ? { dateTo } : {}),
      }
      const res = await reportsApi.generate({ reportType: report.reportType, format, filter })
      if (res.file) downloadBase64(res.file)
    } catch (e) {
      alert(`Export failed: ${e.message}`)
    } finally {
      setExporting(null)
    }
  }

  const cfg = report.chart
  const chartData = rows.length ? aggregate(rows, cfg.groupBy, cfg.valueBy) : []

  const fmtCell = (c, v) => (c === 'date' && v ? new Date(v).toLocaleString() : String(v ?? ''))

  return (
    <>
      <PageHeader
        crumb={
          <span style={{ cursor: 'pointer' }} onClick={() => navigate('/reports')}>
            Insights › Reports
          </span>
        }
        title={
          <span className="flex gap-12" style={{ alignItems: 'center' }}>
            <span style={{ width: 38, height: 38, borderRadius: 11, background: report.color, display: 'grid', placeItems: 'center', color: '#fff' }}>
              <report.icon size={20} />
            </span>
            {report.name}
          </span>
        }
        subtitle={report.desc}
        actions={
          <button className="btn btn-ghost" onClick={() => navigate('/reports')}>
            <ArrowLeft size={16} /> Back
          </button>
        }
      />

      {loading && (
        <div className="card"><div className="card-body">
          <div className="empty-state"><Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} /><div>Generating report…</div></div>
        </div></div>
      )}

      {!loading && error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '12px 16px', fontSize: 13 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {/* ── Filter bar ── */}
          {(pickers.length > 0 || hasDate) && (
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-head">
                <div className="flex gap-12" style={{ alignItems: 'center' }}>
                  <button className={`btn btn-sm ${activeFilterCount ? 'btn-soft' : 'btn-ghost'}`} onClick={() => setShowFilter((s) => !s)}>
                    <FilterIcon size={15} /> Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
                  </button>
                  <span className="cell-muted" style={{ fontSize: 13 }}>
                    Showing {rows.length} of {allRows.length} row(s)
                  </span>
                </div>
                {activeFilterCount > 0 && (
                  <button className="btn btn-ghost btn-sm" onClick={clearFilters}><X size={14} /> Clear</button>
                )}
              </div>
              {showFilter && (
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', padding: '16px 22px', borderTop: '1px solid var(--border)', background: '#f8fafc' }}>
                  {pickers.map((p) => (
                    <div key={p.key} className="field" style={{ minWidth: 170 }}>
                      <label>{p.label}</label>
                      <select value={picks[p.key] || ''} onChange={(e) => setPicks({ ...picks, [p.key]: e.target.value })}>
                        <option value="">All</option>
                        {optionsFor(p.key).map((v) => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </div>
                  ))}
                  {hasDate && (
                    <>
                      <div className="field" style={{ minWidth: 160 }}>
                        <label>From Date</label>
                        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                      </div>
                      <div className="field" style={{ minWidth: 160 }}>
                        <label>To Date</label>
                        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {rows.length === 0 && (
            <div className="card"><div className="card-body">
              <div className="empty-state"><FileBarChart size={36} /><div>{allRows.length === 0 ? 'No data for this report yet.' : 'No rows match the selected filters.'}</div></div>
            </div></div>
          )}

          {rows.length > 0 && (
            <>
              {/* ── Upper: Graph ── */}
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-head">
                  <h3>{cfg.label}</h3>
                  <div className="flex gap-8">
                    <button className="btn btn-ghost btn-sm" onClick={() => doExport('CSV')} disabled={!!exporting}>
                      {exporting === 'CSV' ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <File size={14} />} CSV
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => doExport('PDF')} disabled={!!exporting}>
                      {exporting === 'PDF' ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <FileText size={14} />} PDF
                    </button>
                    <button className="btn btn-primary btn-sm" onClick={() => doExport('EXCEL')} disabled={!!exporting}>
                      {exporting === 'EXCEL' ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <FileSpreadsheet size={14} />} Excel
                    </button>
                  </div>
                </div>
                <div className="card-body">
                  <ResponsiveContainer width="100%" height={360}>
                    {cfg.kind === 'pie' ? (
                      <PieChart>
                        <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={130} paddingAngle={3} label>
                          {chartData.map((e) => <Cell key={e.name} fill={e.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                      </PieChart>
                    ) : (
                      <BarChart data={chartData} margin={{ left: -6, right: 12, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} interval={0} angle={chartData.length > 5 ? -20 : 0} textAnchor={chartData.length > 5 ? 'end' : 'middle'} height={chartData.length > 5 ? 60 : 30} />
                        <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                          {chartData.map((e) => <Cell key={e.name} fill={e.color} />)}
                        </Bar>
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* ── Lower: Table ── */}
              <div className="card">
                <div className="card-head">
                  <h3>Report Data</h3>
                  <span className="cell-muted" style={{ fontSize: 13 }}>{rows.length} row(s)</span>
                </div>
                <div className="table-wrap">
                  <table className="data">
                    <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                    <tbody>
                      {rows.map((row, i) => (
                        <tr key={i}>
                          {cols.map((c) => <td key={c} className="cell-muted">{fmtCell(c, row[c])}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </>
  )
}
