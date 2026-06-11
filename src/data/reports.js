// ============================================================
// Report catalog — shared by the Reports overview and each
// dedicated report screen.
// ============================================================
import {
  Boxes, Truck, RotateCcw, AlertTriangle, Tag, Building2,
  DollarSign, ArrowLeftRight, Store, FileText,
} from 'lucide-react'

// Each entry → a backend report type (+ filter) and a chart config.
export const REPORTS = [
  { key: 'lifecycle', icon: Boxes, name: 'Cylinder Lifecycle Report', desc: 'Full movement history per cylinder / RFID', color: '#4f46e5', reportType: 'CYLINDER_MOVEMENT', filter: {}, chart: { groupBy: 'type', kind: 'bar', label: 'Movements by type' } },
  { key: 'stock', icon: Building2, name: 'Stock / Inventory Report', desc: 'Stock by warehouse, outlet, brand, agency', color: '#3b82f6', reportType: 'STOCK', filter: {}, chart: { groupBy: 'status', kind: 'pie', label: 'Cylinders by status' } },
  { key: 'cost', icon: DollarSign, name: 'Agency Receipt & Cost', desc: 'Purchases and cost per cylinder', color: '#10b981', reportType: 'COST_ANALYSIS', filter: {}, chart: { groupBy: 'brand', valueBy: 'totalCost', kind: 'bar', label: 'Total cost by brand' } },
  { key: 'distribution', icon: Truck, name: 'Distribution Report', desc: 'Warehouse → outlet dispatches', color: '#06b6d4', reportType: 'CYLINDER_MOVEMENT', filter: { movementType: 'DISTRIBUTION' }, chart: { groupBy: 'brand', kind: 'bar', label: 'Dispatches by brand' } },
  { key: 'transfer', icon: ArrowLeftRight, name: 'Outlet Transfer Report', desc: 'Outlet-to-outlet transfers', color: '#8b5cf6', reportType: 'CYLINDER_MOVEMENT', filter: { movementType: 'OUTLET_TRANSFER' }, chart: { groupBy: 'brand', kind: 'bar', label: 'Transfers by brand' } },
  { key: 'returns', icon: RotateCcw, name: 'Returns Report', desc: 'Returns & remaining gas', color: '#f59e0b', reportType: 'CYLINDER_MOVEMENT', filter: { movementType: 'RETURN' }, chart: { groupBy: 'brand', kind: 'bar', label: 'Returns by brand' } },
  { key: 'accountability', icon: Store, name: 'Outlet Accountability', desc: 'Cylinders currently at outlets', color: '#ec4899', reportType: 'STOCK', filter: { status: 'AT_OUTLET' }, chart: { groupBy: 'location', kind: 'bar', label: 'Cylinders by outlet' } },
  { key: 'damage', icon: AlertTriangle, name: 'Damage / Issue Report', desc: 'Issues by type, location, period', color: '#ef4444', reportType: 'DAMAGE', filter: {}, chart: { groupBy: 'type', kind: 'pie', label: 'Issues by type' } },
  { key: 'rfid-history', icon: Tag, name: 'RFID Assignment History', desc: 'Tag assignments (receipts)', color: '#14b8a6', reportType: 'CYLINDER_MOVEMENT', filter: { movementType: 'AGENCY_RECEIPT' }, chart: { groupBy: 'brand', kind: 'bar', label: 'Assignments by brand' } },
  { key: 'agency-return', icon: FileText, name: 'Agency Return (Available)', desc: 'Cylinders eligible for agency return', color: '#64748b', reportType: 'STOCK', filter: { status: 'AVAILABLE' }, chart: { groupBy: 'brand', kind: 'pie', label: 'Available by brand' } },
]

export const findReport = (key) => REPORTS.find((r) => r.key === key)

export const CHART_COLORS = ['#4f46e5', '#06b6d4', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6', '#64748b']

// Group rows by a column; value = sum of `valueBy` (numeric) or row count.
export function aggregate(rows, groupBy, valueBy) {
  const map = {}
  for (const r of rows) {
    const key = String(r[groupBy] ?? '—')
    const val = valueBy ? (parseFloat(r[valueBy]) || 0) : 1
    map[key] = (map[key] || 0) + val
  }
  return Object.entries(map).map(([name, value], i) => ({
    name, value: +Number(value).toFixed(2), color: CHART_COLORS[i % CHART_COLORS.length],
  }))
}

export function downloadBase64(file) {
  const chars = atob(file.base64)
  const bytes = new Uint8Array(chars.length)
  for (let i = 0; i < chars.length; i++) bytes[i] = chars.charCodeAt(i)
  const url = URL.createObjectURL(new Blob([bytes], { type: file.mimeType }))
  const a = document.createElement('a')
  a.href = url
  a.download = file.filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
