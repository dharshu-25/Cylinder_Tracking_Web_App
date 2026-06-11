import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Search, Download, Filter, Loader2, AlertCircle, X } from 'lucide-react'
import { PageHeader, Badge, Modal, Field } from './ui.jsx'
import { exportToCsv } from '../utils/csv.js'

/**
 * Generic master CRUD screen.
 * props:
 *  - title, subtitle, crumb
 *  - columns: [{ key, label, type? ('badge'|'mono'|'strong') }]
 *  - rows: initial static data (used when `resource` is not provided)
 *  - formFields: [{ key, label, type ('text'|'number'|'select'|'password'), options?, required?, hint? }]
 *  - resource: { fetch, create, update, remove } → live Keystone CRUD
 */
export default function MasterTable({ title, subtitle, crumb, columns, rows: initialRows, formFields, resource }) {
  const [rows, setRows] = useState(initialRows || [])
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(null) // {mode:'add'|'edit', data}
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(!!resource)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [showFilter, setShowFilter] = useState(false)
  const [filters, setFilters] = useState({}) // { columnKey: value }

  // Columns we can filter on: badge columns (Status), any column backed by a
  // select form field (Brand, Parent Warehouse, Role, …), plus any column
  // explicitly marked `filterable` (e.g. Name, Location).
  const filterableCols = columns.filter(
    (c) => c.type === 'badge' || c.filterable || formFields.some((f) => f.key === c.key && f.type === 'select')
  )
  const distinctValues = (key) => [...new Set(rows.map((r) => r[key]).filter((v) => v != null && v !== ''))]
  // Full option set = the form's defined options (e.g. Active/Inactive) + any value
  // present in the data — so options like "Inactive" show even with no such rows.
  const filterOptions = (key) => {
    const ff = formFields.find((f) => f.key === key && f.type === 'select')
    return [...new Set([...(ff?.options || []), ...distinctValues(key)])]
  }
  const activeFilterCount = Object.values(filters).filter(Boolean).length

  const reload = async () => {
    if (!resource) return
    setLoading(true); setError(null)
    try {
      setRows(await resource.fetch())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (resource) reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = rows.filter((r) => {
    const matchQuery = Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(query.toLowerCase()))
    const matchFilters = Object.entries(filters).every(([k, v]) => !v || String(r[k] ?? '') === v)
    return matchQuery && matchFilters
  })

  const doExport = () => exportToCsv(filtered, columns, title.replace(/\s+/g, '_'))

  const openAdd = () => {
    setError(null)
    const blank = Object.fromEntries(formFields.map((f) => [f.key, f.type === 'select' ? f.options[0] : '']))
    setForm(blank); setModal({ mode: 'add' })
  }
  const openEdit = (row) => { setError(null); setForm({ ...row }); setModal({ mode: 'edit', data: row }) }
  const closeModal = () => { setError(null); setModal(null) }

  const save = async () => {
    // Normalize: ensure every select carries a real option even if the user
    // never touched it (the dropdown shows the first option, so save it too).
    const data = { ...form }
    for (const f of formFields) {
      if (f.type === 'select' && !String(data[f.key] ?? '').trim() && f.options?.length) {
        data[f.key] = f.options[0]
      }
    }

    const missing = formFields.filter((f) => f.required && !String(data[f.key] ?? '').trim())
    if (missing.length) {
      setError(`Please fill in: ${missing.map((f) => f.label).join(', ')}`)
      return
    }

    // Fixed-length numeric fields (e.g. 10-digit phone).
    const badDigits = formFields.find(
      (f) => f.digits && String(data[f.key] ?? '').trim() && String(data[f.key]).replace(/\D/g, '').length !== f.digits
    )
    if (badDigits) {
      setError(`${badDigits.label} must be exactly ${badDigits.digits} digits.`)
      return
    }

    if (resource) {
      setSaving(true); setError(null)
      try {
        if (modal.mode === 'add') await resource.create(data)
        else await resource.update(modal.data.id, data)
        setModal(null)
        await reload()
      } catch (e) {
        setError(e.message)
      } finally {
        setSaving(false)
      }
      return
    }
    // static fallback
    if (modal.mode === 'add') setRows([{ id: Date.now(), status: 'Active', ...data }, ...rows])
    else setRows(rows.map((r) => (r.id === modal.data.id ? { ...r, ...data } : r)))
    setModal(null)
  }

  // Pull the meaningful "Cannot delete — …" line(s) out of Keystone's wrapper text.
  const cleanDeleteError = (msg) => {
    const matches = String(msg).match(/Cannot delete[^\n;]*/gi)
    return matches ? matches.join(' ') : msg
  }

  const remove = async (id) => {
    if (resource) {
      if (!confirm('Delete this record?')) return
      try { await resource.remove(id); await reload() } catch (e) { setError(cleanDeleteError(e.message)) }
      return
    }
    setRows(rows.filter((r) => r.id !== id))
  }

  const renderCell = (col, row) => {
    const v = row[col.key]
    if (col.type === 'badge') return <Badge value={v} />
    if (col.type === 'mono') return <span className="cell-mono">{v}</span>
    if (col.type === 'strong') return <span className="cell-strong">{v}</span>
    if (col.type === 'muted') return <span className="cell-muted">{v}</span>
    return v
  }

  return (
    <>
      <PageHeader
        crumb={crumb}
        title={title}
        subtitle={subtitle}
        actions={<button className="btn btn-primary" onClick={openAdd}><Plus size={17} /> Add New</button>}
      />

      {error && !modal && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <div className="topbar-search" style={{ width: 300 }}>
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${title.toLowerCase()}…`} />
          </div>
          <div className="flex gap-12">
            {filterableCols.length > 0 && (
              <button className={`btn btn-sm ${activeFilterCount ? 'btn-soft' : 'btn-ghost'}`} onClick={() => setShowFilter((s) => !s)}>
                <Filter size={15} /> Filter{activeFilterCount ? ` (${activeFilterCount})` : ''}
              </button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={doExport} disabled={filtered.length === 0}>
              <Download size={15} /> Export
            </button>
          </div>
        </div>

        {showFilter && filterableCols.length > 0 && (
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end', padding: '14px 22px', borderBottom: '1px solid var(--border)', background: '#f8fafc' }}>
            {filterableCols.map((c) => (
              <div key={c.key} className="field" style={{ minWidth: 170 }}>
                <label>{c.label}</label>
                <select value={filters[c.key] || ''} onChange={(e) => setFilters({ ...filters, [c.key]: e.target.value })}>
                  <option value="">All</option>
                  {filterOptions(c.key).map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
            ))}
            {activeFilterCount > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={() => setFilters({})}><X size={14} /> Clear</button>
            )}
          </div>
        )}
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={columns.length + 1} className="empty-state">
                  <Loader2 size={28} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                  <div>Loading…</div>
                </td></tr>
              )}
              {!loading && filtered.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => <td key={c.key}>{renderCell(c, row)}</td>)}
                  <td>
                    <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
                      <button className="edit" onClick={() => openEdit(row)}><Pencil size={15} /></button>
                      <button className="danger" onClick={() => remove(row.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={columns.length + 1} className="empty-state">No records found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal
          title={`${modal.mode === 'add' ? 'Add' : 'Edit'} ${title.replace(/ Master$/, '').replace(/s$/, '')}`}
          onClose={closeModal}
          footer={
            <>
              <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            </>
          }
        >
          {error && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} /> <span>{error}</span>
            </div>
          )}
          <div className="form-grid">
            {formFields.map((f) => (
              <Field key={f.key} label={f.label} required={f.required} hint={f.hint}>
                {f.type === 'select' ? (
                  // Fall back to the first option so the displayed value always
                  // matches what will be saved (avoids "selected but not saved").
                  <select value={form[f.key] || f.options?.[0] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}>
                    {(f.options || []).map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : f.type === 'tel' ? (
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={f.maxLength || 10}
                    value={form[f.key] ?? ''}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value.replace(/\D/g, '').slice(0, f.maxLength || 10) })}
                    placeholder={f.label}
                  />
                ) : (
                  <input
                    type={f.type === 'password' ? 'password' : f.type || 'text'}
                    value={form[f.key] ?? ''}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    placeholder={f.label}
                  />
                )}
              </Field>
            ))}
          </div>
        </Modal>
      )}
    </>
  )
}
