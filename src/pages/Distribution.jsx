import { useState, useEffect } from 'react'
import { Truck, Keyboard, Search, ArrowRight, Smartphone, Loader2, AlertCircle } from 'lucide-react'
import { PageHeader, Field, Badge } from '../components/ui.jsx'
import { warehouseResource, outletResource, operations, history } from '../api/keystone.js'
import { useQuery } from '../hooks/useQuery.js'

export default function Distribution() {
  const [warehouses, setWarehouses] = useState([])
  const [outlets, setOutlets] = useState([])
  const [rfid, setRfid] = useState('')
  const [found, setFound] = useState(null)
  const [warehouseId, setWarehouseId] = useState('')
  const [outletId, setOutletId] = useState('')
  const [looking, setLooking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { data: dists, loading: histLoading, refetch } = useQuery(() => history.distributions())

  useEffect(() => {
    (async () => {
      const [w, o] = await Promise.all([warehouseResource.fetch(), outletResource.fetch()])
      setWarehouses(w); setOutlets(o)
      setWarehouseId(w[0]?.id || '')
    })().catch((e) => setError(e.message))
  }, [])

  const lookup = async () => {
    if (!rfid.trim()) return
    setLooking(true); setError('')
    try {
      const c = await operations.lookup(rfid.trim())
      if (!c) { setError(`Cylinder ${rfid} not found.`); setFound(null) }
      else setFound(c)
    } catch (e) { setError(e.message) } finally { setLooking(false) }
  }

  const dispatch = async () => {
    if (!found || !outletId || !warehouseId) { setError('Look up a cylinder and pick an outlet.'); return }
    setSaving(true); setError('')
    try {
      await operations.distribute({ rfid: found.rfid, warehouseId, outletId })
      setFound(null); setRfid(''); setOutletId('')
      await refetch()
    } catch (e) { setError(e.message) } finally { setSaving(false) }
  }

  const rows = dists || []

  return (
    <>
      <PageHeader
        crumb={<>Operations › Distribution</>}
        title="Warehouse → Outlet Distribution"
        subtitle="Dispatch cylinders to outlets — saved to the database"
      />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: 12.5, color: '#1d4ed8' }}>
        <Smartphone size={16} /> Field dispatch is also performed on the <strong>mobile app</strong>. This web screen records distributions and shows full history.
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>Dispatch Cylinder</h3></div>
          <div className="card-body">
            <Field label="RFID Number" required>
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

            <Field label="Source Warehouse" required>
              <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
                {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </Field>

            {found && (
              <div className="weight-calc" style={{ marginTop: 4, marginBottom: 18 }}>
                <div className="flex-between"><span className="cell-muted">Cylinder</span><strong className="cell-mono">{found.rfid}</strong></div>
                <div className="flex-between" style={{ marginTop: 8 }}><span className="cell-muted">Brand / Agency</span><strong>{found.brand} · {found.agency}</strong></div>
                <div className="flex-between" style={{ marginTop: 8 }}><span className="cell-muted">Status</span><Badge value={found.status} /></div>
              </div>
            )}

            <Field label="Receiving Outlet" required>
              <select value={outletId} onChange={(e) => setOutletId(e.target.value)}>
                <option value="">Select outlet…</option>
                {outlets.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </Field>

            <button className="btn btn-primary mt-24" onClick={dispatch} disabled={!found || !outletId || saving}>
              {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Truck size={17} />} {saving ? 'Saving…' : 'Dispatch to Outlet'}
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Distribution History</h3><Badge value={`${rows.length} records`} color="green" /></div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Dist #</th><th>Warehouse → Outlet</th><th>RFIDs</th><th>Date</th></tr></thead>
              <tbody>
                {histLoading && <tr><td colSpan={4} className="empty-state"><Loader2 size={26} style={{ animation: 'spin 1s linear infinite' }} /><div>Loading…</div></td></tr>}
                {!histLoading && rows.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-mono">{r.number}</td>
                    <td><span className="cell-muted">{r.warehouse}</span> <ArrowRight size={12} color="#10b981" style={{ verticalAlign: 'middle' }} /> <strong>{r.outlet}</strong></td>
                    <td className="cell-mono" style={{ maxWidth: 150 }}>{r.rfids}</td>
                    <td className="cell-muted">{r.date}</td>
                  </tr>
                ))}
                {!histLoading && rows.length === 0 && <tr><td colSpan={4} className="empty-state"><Truck size={34} /><div>No distributions yet.</div></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
