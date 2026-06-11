import { useState } from 'react'
import { AlertTriangle, Plus, Search, Loader2, AlertCircle } from 'lucide-react'
import { PageHeader, Badge, Modal, Field } from '../components/ui.jsx'
import { brands, outlets } from '../data/mockData.js'
import { issues as issuesApi } from '../api/keystone.js'
import { useQuery } from '../hooks/useQuery.js'
import { useAuth } from '../context/AuthContext.jsx'
import { CAP, can } from '../data/permissions.js'

const TYPES = ['Leakage', 'Low Weight', 'Damage', 'RFID Issue', 'Other']

export default function Issues() {
  const { user } = useAuth()
  const canLog = can(user?.role, CAP.LOG_ISSUE)
  const { data: rows = [], loading, error, refetch } = useQuery(() => issuesApi.list())
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveErr, setSaveErr] = useState('')
  const [form, setForm] = useState({ rfid: '', brand: 'HP Gas', outlet: outlets[0].name, type: 'Leakage', remarks: '' })

  const filtered = (rows || []).filter((r) => Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(query.toLowerCase())))
  const counts = TYPES.slice(0, 4).map((t) => ({ t, n: (rows || []).filter((r) => r.type === t).length }))

  const save = async () => {
    setSaving(true); setSaveErr('')
    try {
      await issuesApi.create(form)
      setModal(false)
      setForm({ rfid: '', brand: 'HP Gas', outlet: outlets[0].name, type: 'Leakage', remarks: '' })
      await refetch()
    } catch (e) {
      setSaveErr(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        crumb={<>Operations › Damage / Issues</>}
        title="Damage & Issue Tracking"
        subtitle="Log and track leakage, low weight, damage and other cylinder issues"
        actions={canLog && <button className="btn btn-primary" onClick={() => setModal(true)}><Plus size={17} /> Report Issue</button>}
      />

      <div className="stat-grid">
        {counts.map(({ t, n }) => (
          <div className="stat-card" style={{ '--accent-color': t === 'Leakage' ? '#ef4444' : t === 'Damage' ? '#f59e0b' : t === 'Low Weight' ? '#8b5cf6' : '#64748b' }} key={t}>
            <div className="stat-value">{n}</div>
            <div className="stat-label">{t}</div>
          </div>
        ))}
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <div className="topbar-search" style={{ width: 300 }}>
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search issues…" />
          </div>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>RFID</th><th>Brand</th><th>Location</th><th>Issue Type</th><th>Remarks</th><th>Reported By</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan={8} className="empty-state"><Loader2 size={28} style={{ animation: 'spin 1s linear infinite' }} /><div>Loading issues…</div></td></tr>}
              {!loading && filtered.length === 0 && <tr><td colSpan={8} className="empty-state"><AlertTriangle size={32} /><div>No issues reported.</div></td></tr>}
              {!loading && filtered.map((r) => (
                <tr key={r.id}>
                  <td className="cell-mono">{r.rfid}</td>
                  <td className="cell-strong">{r.brand}</td>
                  <td className="cell-muted">{r.outlet}</td>
                  <td><Badge value={r.type} color={r.type === 'Leakage' ? 'red' : r.type === 'Damage' ? 'amber' : r.type === 'Low Weight' ? 'violet' : 'slate'} /></td>
                  <td className="cell-muted" style={{ maxWidth: 220 }}>{r.remarks}</td>
                  <td>{r.user}</td>
                  <td className="cell-muted">{r.date ? new Date(r.date).toLocaleString() : '—'}</td>
                  <td><Badge value={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal
          title="Report New Issue"
          onClose={() => setModal(false)}
          footer={<><button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Submitting…' : 'Submit Issue'}</button></>}
        >
          {saveErr && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '10px 14px', fontSize: 13, marginBottom: 16 }}>
              <AlertCircle size={16} /> {saveErr}
            </div>
          )}
          <div className="form-grid">
            <Field label="RFID Number" required><input value={form.rfid} onChange={(e) => setForm({ ...form, rfid: e.target.value })} placeholder="RF1002__" /></Field>
            <Field label="Brand" required><select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })}>{brands.map((b) => <option key={b.id}>{b.name}</option>)}</select></Field>
            <Field label="Location" required><select value={form.outlet} onChange={(e) => setForm({ ...form, outlet: e.target.value })}><option>Warehouse</option>{outlets.map((o) => <option key={o.id}>{o.name}</option>)}</select></Field>
            <Field label="Issue Type" required><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
          </div>
          <Field label="Remarks" required>
            <textarea rows={3} value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} placeholder="Describe the issue…" />
          </Field>
        </Modal>
      )}
    </>
  )
}
