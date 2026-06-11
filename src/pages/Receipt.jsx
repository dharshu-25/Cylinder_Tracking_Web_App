import { useState, useEffect } from 'react'
import { PackagePlus, Keyboard, Check, Sparkles, Smartphone, Loader2, AlertCircle } from 'lucide-react'
import { PageHeader, Field, Badge } from '../components/ui.jsx'
import { brandResource, warehouseResource, agencyResource, operations, history } from '../api/keystone.js'
import { useQuery } from '../hooks/useQuery.js'

export default function Receipt() {
  const [brands, setBrands] = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [agencies, setAgencies] = useState([])
  const [form, setForm] = useState({ rfid: '', brandId: '', agencyId: '', warehouseId: '', cost: '', weight: '' })
  const [locked, setLocked] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // history loaded from the database
  const { data: receipts, loading: histLoading, refetch } = useQuery(() => history.receipts())

  useEffect(() => {
    (async () => {
      const [b, w] = await Promise.all([brandResource.fetch(), warehouseResource.fetch()])
      setBrands(b); setWarehouses(w)
      const firstBrand = b[0]
      setForm((f) => ({ ...f, brandId: firstBrand?.id || '', warehouseId: w[0]?.id || '' }))
      if (firstBrand) loadAgencies(firstBrand.name)
    })().catch((e) => setError(e.message))
  }, [])

  const loadAgencies = async (brandName) => {
    const all = await agencyResource.fetch()
    const filtered = all.filter((a) => a.brand === brandName)
    setAgencies(filtered)
    setForm((f) => ({ ...f, agencyId: filtered[0]?.id || '' }))
  }

  const onBrand = (id) => {
    const name = brands.find((b) => b.id === id)?.name
    setForm((f) => ({ ...f, brandId: id, agencyId: '' }))
    if (name) loadAgencies(name)
  }

  const save = async () => {
    if (!form.rfid || !form.weight || !form.brandId || !form.agencyId || !form.warehouseId) {
      setError('Enter RFID, weight, and select brand / agency / warehouse.')
      return
    }
    setSaving(true); setError('')
    try {
      await operations.receipt({
        rfid: form.rfid.trim(), brandId: form.brandId, agencyId: form.agencyId,
        warehouseId: form.warehouseId, cost: parseFloat(form.cost) || 0, weight: parseFloat(form.weight),
      })
      setLocked(true)
      setForm((f) => ({ ...f, rfid: '', weight: '' }))
      await refetch()
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const rows = receipts || []

  return (
    <>
      <PageHeader
        crumb={<>Operations › Agency Receipt</>}
        title="Agency → Warehouse Receipt"
        subtitle="Register cylinders received from agencies — saved to the database"
      />

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: 12.5, color: '#1d4ed8' }}>
        <Smartphone size={16} /> RFID tags are physically scanned & locked on the <strong>mobile app</strong>. This web screen records receipts and shows full history.
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <div className="card-head">
            <h3>New Receipt Entry</h3>
            {locked && <Badge value="Auto-fill ON" color="green" />}
          </div>
          <div className="card-body">
            {locked && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: 12.5, color: '#047857' }}>
                <Sparkles size={16} /> Brand, Agency & Cost kept from the previous entry. Only RFID & Weight change.
              </div>
            )}
            <div className="form-grid">
              <Field label="RFID Number" required hint="Enter the tag number">
                <div style={{ position: 'relative' }}>
                  <Keyboard size={16} style={{ position: 'absolute', left: 12, top: 13, color: '#94a3b8' }} />
                  <input style={{ paddingLeft: 38 }} value={form.rfid} onChange={(e) => setForm({ ...form, rfid: e.target.value })} placeholder="RF1002__" />
                </div>
              </Field>
              <Field label="Warehouse" required>
                <select value={form.warehouseId} onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}>
                  {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </Field>
              <Field label="Brand" required autofill={locked}>
                <select value={form.brandId} disabled={locked} onChange={(e) => onBrand(e.target.value)}>
                  {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </Field>
              <Field label="Partner Agency" required autofill={locked}>
                <select value={form.agencyId} disabled={locked} onChange={(e) => setForm({ ...form, agencyId: e.target.value })}>
                  <option value="">Select agency…</option>
                  {agencies.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </Field>
              <Field label="Cost per Cylinder (₹)" autofill={locked}>
                <input type="number" value={form.cost} disabled={locked} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="950" />
              </Field>
              <Field label="Cylinder Weight (kg)" required hint="Changes for each cylinder">
                <input type="number" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} placeholder="19.0" />
              </Field>
            </div>

            <div className="flex gap-12 mt-24">
              <button className="btn btn-primary" onClick={save} disabled={saving}>
                {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Check size={17} />} {saving ? 'Saving…' : 'Save Receipt'}
              </button>
              {locked && <button className="btn btn-ghost" onClick={() => setLocked(false)}>Reset Auto-fill</button>}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h3>Receipt History</h3>
            <Badge value={`${rows.length} records`} color="blue" />
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>Receipt #</th><th>Agency</th><th>Warehouse</th><th>Qty</th><th>RFIDs</th><th>Date</th></tr></thead>
              <tbody>
                {histLoading && <tr><td colSpan={6} className="empty-state"><Loader2 size={26} style={{ animation: 'spin 1s linear infinite' }} /><div>Loading…</div></td></tr>}
                {!histLoading && rows.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-mono">{r.number}</td>
                    <td className="cell-strong">{r.agency}</td>
                    <td className="cell-muted">{r.warehouse}</td>
                    <td>{r.qty}</td>
                    <td className="cell-mono" style={{ maxWidth: 140 }}>{r.rfids}</td>
                    <td className="cell-muted">{r.date}</td>
                  </tr>
                ))}
                {!histLoading && rows.length === 0 && (
                  <tr><td colSpan={6} className="empty-state"><PackagePlus size={34} /><div>No receipts yet.</div></td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
