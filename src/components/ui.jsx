import { X } from 'lucide-react'

// ---------- Status badge ----------
const STATUS_COLOR = {
  Active: 'green', Inactive: 'slate', Open: 'red', Investigating: 'amber', Resolved: 'green',
  'In Warehouse': 'blue', 'At Outlet': 'green', 'In Transit': 'amber', Returned: 'violet',
  'Agency Return': 'slate', Assigned: 'blue', 'In Outlet': 'green', Available: 'violet',
  Accepted: 'green', Rejected: 'red',
}
export function Badge({ value, color }) {
  const c = color || STATUS_COLOR[value] || 'slate'
  return (
    <span className={`badge ${c}`}>
      <span className="pip" />
      {value}
    </span>
  )
}

// ---------- Page header ----------
export function PageHeader({ crumb, title, subtitle, actions }) {
  return (
    <div className="page-head">
      <div>
        {crumb && <div className="breadcrumb">{crumb}</div>}
        <h2>{title}</h2>
        {subtitle && <div className="sub">{subtitle}</div>}
      </div>
      {actions && <div className="flex gap-12">{actions}</div>}
    </div>
  )
}

// ---------- Stat card ----------
export function StatCard({ icon: Icon, value, label, color, trend }) {
  return (
    <div className="stat-card" style={{ '--accent-color': color }}>
      <div className="stat-icon" style={{ background: color }}>
        <Icon size={22} />
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {trend && (
        <span className={`stat-trend ${trend.dir}`}>
          {trend.dir === 'up' ? '▲' : '▼'} {trend.text}
        </span>
      )}
    </div>
  )
}

// ---------- Modal ----------
export function Modal({ title, onClose, children, footer }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

// ---------- Field ----------
export function Field({ label, required, hint, autofill, children }) {
  return (
    <div className={`field ${autofill ? 'field-autofill' : ''}`}>
      <label>
        {label} {required && <span className="req">*</span>}
      </label>
      {children}
      {hint && <span className="hint">{hint}</span>}
    </div>
  )
}
