import { useState } from 'react'
import { Search, Radio, Tag, Award, Container, Store, Weight, Activity, AlertCircle } from 'lucide-react'
import { PageHeader, Badge } from '../components/ui.jsx'
import { cylinders as cylindersApi } from '../api/keystone.js'

export default function RfidLookup() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const lookup = async (rfid) => {
    const q = (rfid || input).trim()
    if (!q) return
    setLoading(true); setError('')
    try {
      const found = await cylindersApi.lookup(q)
      if (!found) { setError(`No cylinder found for RFID "${q}".`); setResult(null) }
      else setResult(found)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const InfoRow = ({ icon: Icon, label, value, badge }) => (
    <div className="flex-between" style={{ padding: '13px 0', borderBottom: '1px solid #f1f5f9' }}>
      <span className="flex gap-12" style={{ alignItems: 'center', color: 'var(--text-muted)', fontSize: 13.5 }}>
        <Icon size={17} /> {label}
      </span>
      {badge ? <Badge value={value} /> : <strong style={{ color: 'var(--navy-800)' }}>{value}</strong>}
    </div>
  )

  return (
    <>
      <PageHeader
        crumb={<>Operations › RFID Lookup</>}
        title="RFID Lookup"
        subtitle="Enter an RFID tag number to view full cylinder details and movement history"
      />

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body" style={{ display: 'flex', gap: 14, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div className="field" style={{ flex: 1, minWidth: 260 }}>
            <label>RFID Number</label>
            <div style={{ position: 'relative' }}>
              <Radio size={17} style={{ position: 'absolute', left: 13, top: 13, color: '#94a3b8' }} />
              <input
                style={{ paddingLeft: 40 }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && lookup()}
                placeholder="e.g. RF100234"
              />
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => lookup()} style={{ padding: '12px 22px' }}>
            <Search size={18} /> {loading ? 'Searching…' : 'Lookup'}
          </button>
          <div className="flex gap-8">
            {['RF100234', 'RF100235', 'RF100236'].map((rf) => (
              <button key={rf} className="btn btn-ghost btn-sm" onClick={() => { setInput(rf); lookup(rf) }}>{rf}</button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '11px 16px', fontSize: 13, marginBottom: 16 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {result && (
        <div className="grid-2">
          <div className="card">
            <div className="card-head">
              <div className="flex gap-12" style={{ alignItems: 'center' }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg,#4f46e5,#06b6d4)', display: 'grid', placeItems: 'center', color: '#fff' }}>
                  <Container size={22} />
                </div>
                <div>
                  <h3 style={{ fontFamily: 'monospace' }}>{result.rfid}</h3>
                  <div className="sub">{result.brand} · {result.agency}</div>
                </div>
              </div>
              <Badge value={result.status} />
            </div>
            <div className="card-body" style={{ paddingTop: 6 }}>
              <InfoRow icon={Award} label="Brand" value={result.brand} />
              <InfoRow icon={Container} label="Partner Agency" value={result.agency} />
              <InfoRow icon={Store} label="Current Location" value={result.status === 'At Outlet' ? result.outlet : result.status === 'Available' ? 'Returned (Available)' : 'In Warehouse'} />
              <InfoRow icon={Tag} label="RFID Status" value={result.rfidStatus} badge />
              <InfoRow icon={Activity} label="Last Updated" value={result.updatedAt ? new Date(result.updatedAt).toLocaleString() : '—'} />

              <div className="weight-calc" style={{ marginTop: 20 }}>
                <div className="flex gap-8" style={{ alignItems: 'center', marginBottom: 8, color: 'var(--primary-600)', fontWeight: 700 }}>
                  <Weight size={17} /> Weight Details
                </div>
                <div className="calc-row"><span>Tare Weight</span><span>{result.tareWeight} kg</span></div>
                <div className="calc-row"><span>Current Weight</span><span>{result.currentWeight} kg</span></div>
                <div className="calc-row total">
                  <span>Remaining Gas</span>
                  <span style={{ color: result.remainingGas > 0 ? '#b45309' : '#047857' }}>{result.remainingGas} kg</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Movement History</h3><Badge value={`${result.movements.length} events`} color="slate" /></div>
            <div className="card-body">
              <div className="timeline">
                {result.movements.map((m, i) => (
                  <div key={i} className={`tl-item ${m.done ? 'done' : ''}`}>
                    <div className="tl-title">{m.type}</div>
                    <div className="tl-meta">{m.from} → {m.to}</div>
                    <div className="tl-meta">👤 {m.user} · {new Date(m.date).toLocaleString()}</div>
                  </div>
                ))}
                {result.movements.length === 0 && <div className="cell-muted">No movement history yet.</div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
