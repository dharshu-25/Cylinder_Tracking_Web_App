// ============================================================
// Mock data — mirrors the backend DB schema.
// Swap api/* calls to the real backend to go live.
// ============================================================

export const brands = [
  { id: 1, name: 'HP Gas', standardWeight: 19, tareWeight: 3, status: 'Active', agencies: 3 },
  { id: 2, name: 'Bharat Gas', standardWeight: 19, tareWeight: 3, status: 'Active', agencies: 2 },
  { id: 3, name: 'Indian Gas', standardWeight: 19, tareWeight: 3, status: 'Active', agencies: 2 },
  { id: 4, name: 'Total Gas', standardWeight: 21, tareWeight: 3.5, status: 'Active', agencies: 2 },
]

export const agencies = [
  { id: 1, name: 'HP Agency North', brand: 'HP Gas', contact: 'R. Kumar', phone: '+91 98400 11111', status: 'Active' },
  { id: 2, name: 'HP Agency South', brand: 'HP Gas', contact: 'S. Devi', phone: '+91 98400 22222', status: 'Active' },
  { id: 3, name: 'HP Agency East', brand: 'HP Gas', contact: 'M. Iqbal', phone: '+91 98400 33333', status: 'Active' },
  { id: 4, name: 'Bharat Central', brand: 'Bharat Gas', contact: 'A. Raman', phone: '+91 98400 44444', status: 'Active' },
  { id: 5, name: 'Bharat West', brand: 'Bharat Gas', contact: 'P. Nair', phone: '+91 98400 55555', status: 'Inactive' },
  { id: 6, name: 'Indian Prime', brand: 'Indian Gas', contact: 'K. Selvam', phone: '+91 98400 66666', status: 'Active' },
  { id: 7, name: 'Total Energy', brand: 'Total Gas', contact: 'V. Joseph', phone: '+91 98400 77777', status: 'Active' },
]

export const warehouses = [
  { id: 1, name: 'Aaladipattiyan Central WH', code: 'WH-001', location: 'Aaladipattiyan', manager: 'Suresh M.', outlets: 16, status: 'Active' },
  { id: 2, name: 'North Regional WH', code: 'WH-002', location: 'Trichy', manager: 'Anand R.', outlets: 8, status: 'Active' },
]

export const outlets = [
  { id: 1, name: 'Outlet 01 - Main Road', code: 'OUT-01', warehouse: 'Aaladipattiyan Central WH', manager: 'Ravi K.', phone: '+91 90000 10001', status: 'Active' },
  { id: 2, name: 'Outlet 02 - Market', code: 'OUT-02', warehouse: 'Aaladipattiyan Central WH', manager: 'Deepa S.', phone: '+91 90000 10002', status: 'Active' },
  { id: 3, name: 'Outlet 03 - Bypass', code: 'OUT-03', warehouse: 'Aaladipattiyan Central WH', manager: 'Karthik V.', phone: '+91 90000 10003', status: 'Active' },
  { id: 4, name: 'Outlet 04 - Township', code: 'OUT-04', warehouse: 'Aaladipattiyan Central WH', manager: 'Priya N.', phone: '+91 90000 10004', status: 'Active' },
  { id: 5, name: 'Outlet 05 - Riverside', code: 'OUT-05', warehouse: 'North Regional WH', manager: 'Mohan B.', phone: '+91 90000 10005', status: 'Inactive' },
]

export const users = [
  { id: 1, name: 'Admin User', username: 'admin', role: 'Super Admin', location: 'HQ', phone: '+91 99999 00001', status: 'Active' },
  { id: 2, name: 'Suresh M.', username: 'suresh.wh', role: 'Warehouse Manager', location: 'Aaladipattiyan Central WH', phone: '+91 99999 00002', status: 'Active' },
  { id: 3, name: 'Ravi K.', username: 'ravi.out01', role: 'Outlet Manager', location: 'Outlet 01 - Main Road', phone: '+91 99999 00003', status: 'Active' },
  { id: 4, name: 'Deepa S.', username: 'deepa.out02', role: 'Outlet Manager', location: 'Outlet 02 - Market', phone: '+91 99999 00004', status: 'Active' },
  { id: 5, name: 'Anand R.', username: 'anand.wh', role: 'Warehouse Staff', location: 'North Regional WH', phone: '+91 99999 00005', status: 'Active' },
]

// The only 3 statuses in the system (per plan §9 RFID Status)
//   Assigned  → RFID assigned, cylinder held in warehouse (full gas)
//   At Outlet → cylinder delivered to an outlet (gas being consumed)
//   Available → empty cylinder returned, RFID released & reusable (gas = 0)
export const STATUSES = ['Assigned', 'At Outlet', 'Available']
const brandNames = ['HP Gas', 'Bharat Gas', 'Indian Gas', 'Total Gas']

export const cylinders = Array.from({ length: 28 }).map((_, i) => {
  const brand = brandNames[i % 4]
  const tare = brand === 'Total Gas' ? 3.5 : 3
  const std = brand === 'Total Gas' ? 21 : 19
  const status = STATUSES[i % STATUSES.length]
  const remainingGas = status === 'At Outlet' ? +(Math.random() * 4 + 2).toFixed(1)
    : status === 'Available' ? 0
    : std - tare // Assigned = full gas, in warehouse
  return {
    id: i + 1,
    rfid: `RF${String(100234 + i)}`,
    brand,
    agency: agencies.find((a) => a.brand === brand)?.name || '—',
    outlet: status === 'At Outlet' ? outlets[i % 4].name : '—',
    tareWeight: tare,
    currentWeight: +(tare + remainingGas).toFixed(1),
    remainingGas: +remainingGas.toFixed(1),
    cost: 950 + (i % 5) * 25,
    status,        // one of STATUSES
    rfidStatus: status, // RFID tag status is the same 3-value set
    updatedAt: `2026-06-0${(i % 7) + 1} ${10 + (i % 9)}:${(i * 7) % 60 < 10 ? '0' : ''}${(i * 7) % 60}`,
  }
})

export const movementHistory = [
  { type: 'Agency Receipt', from: 'HP Agency North', to: 'Aaladipattiyan Central WH', user: 'Suresh M.', date: '2026-06-01 09:14', done: true },
  { type: 'RFID Assigned', from: 'Warehouse', to: 'RF100234', user: 'Suresh M.', date: '2026-06-01 09:15', done: true },
  { type: 'Warehouse → Outlet', from: 'Aaladipattiyan Central WH', to: 'Outlet 01 - Main Road', user: 'Ravi K.', date: '2026-06-03 14:22', done: true },
  { type: 'Outlet Receipt', from: 'In Transit', to: 'Outlet 01 - Main Road', user: 'Ravi K.', date: '2026-06-03 15:40', done: true },
  { type: 'In Use at Outlet', from: 'Outlet 01 - Main Road', to: '—', user: 'Ravi K.', date: '2026-06-04 10:00', done: false },
]

export const issues = [
  { id: 1, rfid: 'RF100240', brand: 'Bharat Gas', outlet: 'Outlet 02 - Market', type: 'Leakage', user: 'Deepa S.', date: '2026-06-05 11:20', remarks: 'Valve hissing sound detected', status: 'Open' },
  { id: 2, rfid: 'RF100237', brand: 'HP Gas', outlet: 'Outlet 01 - Main Road', type: 'Low Weight', user: 'Ravi K.', date: '2026-06-04 16:45', remarks: 'Received 1.2kg under standard', status: 'Investigating' },
  { id: 3, rfid: 'RF100251', brand: 'Indian Gas', outlet: 'Outlet 03 - Bypass', type: 'Damage', user: 'Karthik V.', date: '2026-06-03 09:10', remarks: 'Dent on body, base ring bent', status: 'Resolved' },
  { id: 4, rfid: 'RF100244', brand: 'Total Gas', outlet: 'Warehouse', type: 'Other', user: 'Suresh M.', date: '2026-06-02 13:30', remarks: 'RFID tag not reading consistently', status: 'Open' },
]

export const rfidAssignments = [
  { id: 1, rfid: 'RF100234', brand: 'HP Gas', agency: 'HP Agency North', outlet: 'Outlet 01 - Main Road', assignedDate: '2026-06-01', releasedDate: '—', status: 'Assigned' },
  { id: 2, rfid: 'RF100235', brand: 'Bharat Gas', agency: 'Bharat Central', outlet: 'Outlet 02 - Market', assignedDate: '2026-05-28', releasedDate: '—', status: 'At Outlet' },
  { id: 3, rfid: 'RF100236', brand: 'Indian Gas', agency: 'Indian Prime', outlet: '—', assignedDate: '2026-05-20', releasedDate: '2026-06-02', status: 'Available' },
  { id: 4, rfid: 'RF100237', brand: 'HP Gas', agency: 'HP Agency South', outlet: 'Outlet 01 - Main Road', assignedDate: '2026-05-30', releasedDate: '—', status: 'At Outlet' },
]

// Dashboard datasets
export const kpis = {
  totalCylinders: 1284,
  inWarehouse: 412,
  atOutlets: 738,
  pendingReturns: 96,
  rfidAvailable: 134,
  openIssues: 7,
}

export const movementTrend = [
  { day: 'Mon', received: 42, distributed: 38, returned: 20 },
  { day: 'Tue', received: 55, distributed: 49, returned: 28 },
  { day: 'Wed', received: 38, distributed: 52, returned: 31 },
  { day: 'Thu', received: 61, distributed: 44, returned: 25 },
  { day: 'Fri', received: 48, distributed: 58, returned: 40 },
  { day: 'Sat', received: 72, distributed: 65, returned: 33 },
  { day: 'Sun', received: 30, distributed: 22, returned: 18 },
]

export const brandDistribution = [
  { name: 'HP Gas', value: 458, color: '#4f46e5' },
  { name: 'Bharat Gas', value: 362, color: '#06b6d4' },
  { name: 'Indian Gas', value: 284, color: '#f59e0b' },
  { name: 'Total Gas', value: 180, color: '#10b981' },
]

export const statusBreakdown = [
  { name: 'Assigned', value: 412, color: '#3b82f6' },
  { name: 'At Outlet', value: 738, color: '#10b981' },
  { name: 'Available', value: 134, color: '#8b5cf6' },
]

export const roles = ['Super Admin', 'Office Admin', 'Warehouse Manager', 'Warehouse Staff', 'Outlet Manager', 'Outlet Staff', 'Auditor']

// Cylinder Weight Master (per plan §5.2-C)
export const cylinderWeights = [
  { id: 1, brand: 'HP Gas', totalWeight: 19, tareWeight: 3, defaultGas: 16, status: 'Active' },
  { id: 2, brand: 'Bharat Gas', totalWeight: 19, tareWeight: 3, defaultGas: 16, status: 'Active' },
  { id: 3, brand: 'Indian Gas', totalWeight: 19, tareWeight: 3, defaultGas: 16, status: 'Active' },
  { id: 4, brand: 'Total Gas', totalWeight: 21, tareWeight: 3.5, defaultGas: 17.5, status: 'Active' },
]

// Role & Permission Master (per plan §5.2-G) — module CRUD toggles
export const rolePermissions = [
  { id: 1, role: 'Super Admin', masters: 'Full', operations: 'Full', reports: 'Full', users: 'Full', status: 'Active' },
  { id: 2, role: 'Office Admin', masters: 'Full', operations: 'Approve', reports: 'Full', users: 'Full', status: 'Active' },
  { id: 3, role: 'Warehouse Manager', masters: 'View', operations: 'Full', reports: 'View', users: 'None', status: 'Active' },
  { id: 4, role: 'Outlet Manager', masters: 'None', operations: 'Limited', reports: 'Own', users: 'None', status: 'Active' },
  { id: 5, role: 'Auditor', masters: 'View', operations: 'None', reports: 'View', users: 'None', status: 'Active' },
]

// Cylinders eligible for agency return (gas = 0, RFID Available)
export const agencyReturnQueue = cylinders
  .filter((c) => c.remainingGas === 0 && c.status === 'Available')
  .map((c) => ({ ...c, approver: 'Pending', returnDate: '—' }))
