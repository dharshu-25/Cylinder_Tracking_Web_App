import { useState, useEffect } from 'react'
import { ArrowLeftRight, Keyboard, Search, Smartphone, User, Loader2, AlertCircle } from 'lucide-react'
import { PageHeader, Field, Badge } from '../components/ui.jsx'
import { outletResource, userResource, operations, history } from '../api/keystone.js'
import { useQuery } from '../hooks/useQuery.js'

export default function OutletTransfer() {
  const [outlets, setOutlets] = useState([])
  const [users, setUsers] = useState([])
  const [rfid, setRfid] = useState('')
  const [found, setFound] = useState(null)
  const [sourceOutletId, setSourceOutletId] = useState('')
  const [sourceUserId, setSourceUserId] = useState('')
  const [destOutletId, setDestOutletId] = useState('')
  const [destUserId, setDestUserId] = useState('')
  const [looking, setLooking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { data: transfers, loading: histLoading, refetch } = useQuery(() => history.transfers())

  useEffect(() => {
    (async () => {
      const [o, u] = await Promise.all([outletResource.fetch(), userResource.fetch()])
      setOutlets(o); setUsers(u)
    })().catch((e) => setError(e.message))
  }, [])

  const lookup = async () => {
    if (!rfid.trim()) return
    setLooking(true); setError('')
    try {
      const c = await operations.lookup(rfid.trim())
      if (!c) { setError(`Cylinder ${rfid} not found.`); setFound(null) }
      else {
        setFound(c)
        if (c.outletId) setSourceOutletId(c.outletId)
      }
    } catch (e) { setError(e.message) } finally { setLooking(false) }
  }

  const transfer = async () => {
    if (!found || !sourceOutletId || !destOutletId) { setError('Look up a cylinder and pick source + destination outlet.'); return }
    if (sourceOutletId === destOutletId) { setError('Source and destination outlet must differ.'); return }
    setSaving(true); setError('')
    try {
      await operations.transfer({ rfid: found.rfid, sourceOutletId, destinationOutletId: destOutletId, sourceUserId, destUserId })
      setFound(null); setRfid(''); setDestOutletId(''); setDestUserId('')
      await refetch()
    } catch (e) { setError(e.message) } finally { setSaving(false) }
  }

  const rows = transfers || []

  return (
    <>
      <PageHeader
        crumb={<>Operations › Outlet Transfer</>}
        title="Outlet → Outlet Transfer"
        subtitle="Transfer cylinder ownership between outlets — saved to the database"
      />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: 12.5, color: '#1d4ed8' }}>
        <Smartphone size={16} /> Transfers can also be recorded on the <strong>mobile app</strong>. This web screen records transfers and shows full history.
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>New Transfer</h3></div>
          <div className="card-body">
            <Field label="Cylinder RFID" required>
              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Keyboard size={16} style={{ position: 'absolute', left: 12, top: 13, color: '#94a3b8' }} />
                  <input style={{ paddingLeft: 38 }} value={rfid} onChange={(e) => setRfid(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && lookup()} placeholder="Enter RF1002__" />
                </div>
                <button className="btn btn-ghost" onClick={lookup} disabled={looking}>
                  {looking ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Search size={15} />} Lookup
                </button>
              </div>
            </Field>

            {found && (
              <div className="weight-calc" style={{ marginBottom: 18 }}>
                <div className="flex-between"><span className="cell-muted">Cylinder</span><strong className="cell-mono">{found.rfid}</strong></div>
                <div className="flex-between" style={{ marginTop: 8 }}><span className="cell-muted">Brand · Current</span><strong>{found.brand} · {found.outlet}</strong></div>
              </div>
            )}

            <div className="form-grid">
              <Field label="Source Outlet" required>
                <select value={sourceOutletId} onChange={(e) => setSourceOutletId(e.target.value)}>
                  <option value="">Select…</option>
                  {outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </Field>
              <Field label="Source Outlet User">
                <select value={sourceUserId} onChange={(e) => setSourceUserId(e.target.value)}>
                  <option value="">Select…</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </Field>
              <Field label="Destination Outlet" required>
                <select value={destOutletId} onChange={(e) => setDestOutletId(e.target.value)}>
                  <option value="">Select…</option>
                  {outlets.filter((o) => o.id !== sourceOutletId).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </Field>
              <Field label="Destination Outlet User">
                <select value={destUserId} onChange={(e) => setDestUserId(e.target.value)}>
                  <option value="">Select…</option>
                  {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </Field>
            </div>

            <button className="btn btn-primary mt-24" onClick={transfer} disabled={!found || !destOutletId || saving}>
              {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <ArrowLeftRight size={17} />} {saving ? 'Saving…' : 'Transfer Ownership'}
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Transfer History</h3><Badge value={`${rows.length} records`} color="violet" /></div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Transfer #</th><th>From → To</th><th>RFIDs</th><th>Received By</th><th>Date</th></tr></thead>
              <tbody>
                {histLoading && <tr><td colSpan={5} className="empty-state"><Loader2 size={26} style={{ animation: 'spin 1s linear infinite' }} /><div>Loading…</div></td></tr>}
                {!histLoading && rows.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-mono">{r.number}</td>
                    <td><span className="cell-muted">{r.from}</span> → <strong>{r.to}</strong></td>
                    <td className="cell-mono" style={{ maxWidth: 130 }}>{r.rfids}</td>
                    <td><span className="flex gap-8" style={{ alignItems: 'center' }}><User size={13} />{r.user}</span></td>
                    <td className="cell-muted">{r.date}</td>
                  </tr>
                ))}
                {!histLoading && rows.length === 0 && <tr><td colSpan={5} className="empty-state"><ArrowLeftRight size={34} /><div>No transfers yet.</div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
