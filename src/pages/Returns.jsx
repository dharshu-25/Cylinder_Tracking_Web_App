import { useState, useEffect } from 'react'
import { RotateCcw, Keyboard, Search, CheckCircle2, XCircle, Scale, Smartphone, Loader2, AlertCircle } from 'lucide-react'
import { PageHeader, Field, Badge } from '../components/ui.jsx'
import { warehouseResource, outletResource, operations, history } from '../api/keystone.js'
import { useQuery } from '../hooks/useQuery.js'

export default function Returns() {
  const [warehouses, setWarehouses] = useState([])
  const [outlets, setOutlets] = useState([])
  const [rfid, setRfid] = useState('')
  const [scanned, setScanned] = useState(null)
  const [warehouseId, setWarehouseId] = useState('')
  const [currentWeight, setCurrentWeight] = useState('')
  const [looking, setLooking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { data: returns, loading: histLoading, refetch } = useQuery(() => history.returns())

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
      if (!c) { setError(`Cylinder ${rfid} not found.`); setScanned(null) }
      else { setScanned(c); setCurrentWeight('') }
    } catch (e) { setError(e.message) } finally { setLooking(false) }
  }

  const remainingGas = scanned && currentWeight !== '' ? Math.max(0, +(parseFloat(currentWeight) - scanned.tareWeight).toFixed(2)) : null
  const accepted = remainingGas !== null && remainingGas <= 0

  const verify = async () => {
    if (!scanned || currentWeight === '' || !warehouseId) { setError('Look up a cylinder and enter current weight.'); return }
    setSaving(true); setError('')
    try {
      // resolve the originating outlet id by name
      const outletRef = outlets.find((o) => o.name === scanned.outlet) || outlets[0]
      await operations.returnCylinder({
        rfid: scanned.rfid, outletId: outletRef?.id, warehouseId,
        currentWeight: parseFloat(currentWeight), tareWeight: scanned.tareWeight,
      })
      setScanned(null); setRfid(''); setCurrentWeight('')
      await refetch()
    } catch (e) { setError(e.message) } finally { setSaving(false) }
  }

  const rows = returns || []

  return (
    <>
      <PageHeader
        crumb={<>Operations › Returns & Verify</>}
        title="Outlet → Warehouse Return"
        subtitle="Verify weight & process returns — saved to the database"
      />

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: 12.5, color: '#1d4ed8' }}>
        <Smartphone size={16} /> Returns can also be processed on the <strong>mobile app</strong>. This web screen verifies weight and shows full history.
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <div className="card-head"><h3>Return Verification</h3></div>
          <div className="card-body">
            <Field label="Returning Cylinder RFID" required>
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

            {scanned && (
              <>
                <div className="flex gap-16 mt-16" style={{ flexWrap: 'wrap' }}>
                  <div><div className="cell-muted" style={{ fontSize: 12 }}>Originating Outlet</div><strong>{scanned.outlet}</strong></div>
                  <div><div className="cell-muted" style={{ fontSize: 12 }}>Brand</div><strong>{scanned.brand}</strong></div>
                  <div><div className="cell-muted" style={{ fontSize: 12 }}>Tare Weight</div><strong>{scanned.tareWeight} kg</strong></div>
                </div>

                <div className="form-grid mt-16">
                  <Field label="Receiving Warehouse" required>
                    <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)}>
                      {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                    </select>
                  </Field>
                  <Field label="Current Weight (kg)" required hint="Weigh the returned cylinder">
                    <div style={{ position: 'relative' }}>
                      <Scale size={16} style={{ position: 'absolute', left: 12, top: 13, color: '#94a3b8' }} />
                      <input style={{ paddingLeft: 38 }} type="number" value={currentWeight} onChange={(e) => setCurrentWeight(e.target.value)} placeholder="e.g. 3.0" />
                    </div>
                  </Field>
                </div>

                {remainingGas !== null && (
                  <div className="weight-calc" style={{ marginTop: 18, borderColor: accepted ? '#86efac' : '#fca5a5', background: accepted ? 'linear-gradient(135deg,#f0fdf4,#dcfce7)' : 'linear-gradient(135deg,#fef2f2,#fee2e2)' }}>
                    <div className="calc-row"><span>Current Weight</span><span>{currentWeight} kg</span></div>
                    <div className="calc-row"><span>– Tare Weight</span><span>{scanned.tareWeight} kg</span></div>
                    <div className="calc-row total"><span>Remaining Gas</span><span>{remainingGas} kg</span></div>
                    <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, color: accepted ? '#047857' : '#b91c1c' }}>
                      {accepted ? <CheckCircle2 size={22} /> : <XCircle size={22} />}
                      {accepted ? 'ACCEPT — Gas balance is zero. Eligible for agency return.' : 'REJECT — Gas remains. Return to outlet for full usage.'}
                    </div>
                  </div>
                )}

                <button className="btn btn-primary mt-24" onClick={verify} disabled={currentWeight === '' || saving}>
                  {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <RotateCcw size={17} />} {saving ? 'Saving…' : `Confirm ${accepted ? 'Acceptance' : 'Rejection'}`}
                </button>
              </>
            )}
            {!scanned && <div className="empty-state"><RotateCcw size={36} /><div>Enter a returning cylinder's RFID to begin verification.</div></div>}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Return History</h3><Badge value={`${rows.length} records`} color="slate" /></div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Return #</th><th>RFID</th><th>Outlet</th><th>Gas (kg)</th><th>Result</th><th>Date</th></tr></thead>
              <tbody>
                {histLoading && <tr><td colSpan={6} className="empty-state"><Loader2 size={26} style={{ animation: 'spin 1s linear infinite' }} /><div>Loading…</div></td></tr>}
                {!histLoading && rows.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-mono">{r.number}</td>
                    <td className="cell-mono">{r.rfid}</td>
                    <td className="cell-muted">{r.outlet}</td>
                    <td><strong style={{ color: r.remainingGas > 0 ? '#b45309' : '#047857' }}>{r.remainingGas}</strong></td>
                    <td><Badge value={r.result} /></td>
                    <td className="cell-muted">{r.date}</td>
                  </tr>
                ))}
                {!histLoading && rows.length === 0 && <tr><td colSpan={6} className="empty-state">No returns processed yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
