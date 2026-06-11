import { useState } from 'react'
import { CheckCircle2, Send, PackageCheck, Info } from 'lucide-react'
import { PageHeader, Badge } from '../components/ui.jsx'
import { cylinders } from '../data/mockData.js'

export default function AgencyReturn() {
  // Eligible = gas balance zero, RFID released (Available)
  const eligible = cylinders.filter((c) => c.remainingGas === 0 && c.status === 'Available')
  const [queue, setQueue] = useState(eligible.map((c) => ({ ...c, selected: false })))
  const [returned, setReturned] = useState([])

  const toggle = (id) => setQueue(queue.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c)))
  const selectAll = (val) => setQueue(queue.map((c) => ({ ...c, selected: val })))
  const selectedCount = queue.filter((c) => c.selected).length

  const approve = () => {
    const approved = queue.filter((c) => c.selected)
    setReturned([...approved.map((c) => ({ ...c, returnDate: new Date().toLocaleDateString(), approver: 'Admin User' })), ...returned])
    setQueue(queue.filter((c) => !c.selected))
  }

  return (
    <>
      <PageHeader
        crumb={<>Operations › Agency Return</>}
        title="Agency Return Processing"
        subtitle="Approve accepted cylinders (gas balance = 0) for return to their partner agency"
        actions={
          <button className="btn btn-primary" onClick={approve} disabled={selectedCount === 0}>
            <Send size={16} /> Approve Return ({selectedCount})
          </button>
        }
      />

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: 12.5, color: '#047857' }}>
        <Info size={16} /> Only cylinders with <strong>zero gas balance</strong> (tare weight only) are eligible. On approval, the RFID tag is released and becomes <strong>Available</strong> for reassignment.
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-head">
          <h3>Eligible for Agency Return</h3>
          <div className="flex gap-12">
            <button className="btn btn-ghost btn-sm" onClick={() => selectAll(true)}>Select All</button>
            <button className="btn btn-ghost btn-sm" onClick={() => selectAll(false)}>Clear</button>
            <Badge value={`${queue.length} eligible`} color="green" />
          </div>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th style={{ width: 40 }}></th>
                <th>RFID</th><th>Brand</th><th>Agency</th><th>Tare</th><th>Gas Balance</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((c) => (
                <tr key={c.id} style={{ background: c.selected ? '#f5f3ff' : undefined }}>
                  <td><input type="checkbox" checked={c.selected} onChange={() => toggle(c.id)} style={{ width: 17, height: 17, accentColor: '#4f46e5' }} /></td>
                  <td className="cell-mono">{c.rfid}</td>
                  <td className="cell-strong">{c.brand}</td>
                  <td className="cell-muted">{c.agency}</td>
                  <td>{c.tareWeight} kg</td>
                  <td><span className="flex gap-8" style={{ alignItems: 'center', color: '#047857', fontWeight: 600 }}><CheckCircle2 size={15} /> 0 kg</span></td>
                  <td><Badge value="Accepted" /></td>
                </tr>
              ))}
              {queue.length === 0 && <tr><td colSpan={7} className="empty-state"><PackageCheck size={36} /><div>No cylinders pending agency return.</div></td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {returned.length > 0 && (
        <div className="card">
          <div className="card-head"><h3>Returned to Agency</h3><Badge value={`${returned.length} returned`} color="slate" /></div>
          <div className="table-wrap">
            <table className="data">
              <thead><tr><th>RFID</th><th>Brand</th><th>Agency</th><th>Return Date</th><th>Approved By</th><th>Status</th></tr></thead>
              <tbody>
                {returned.map((c) => (
                  <tr key={c.id}>
                    <td className="cell-mono">{c.rfid}</td>
                    <td className="cell-strong">{c.brand}</td>
                    <td className="cell-muted">{c.agency}</td>
                    <td className="cell-muted">{c.returnDate}</td>
                    <td>{c.approver}</td>
                    <td><Badge value="Agency Return" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  )
}
