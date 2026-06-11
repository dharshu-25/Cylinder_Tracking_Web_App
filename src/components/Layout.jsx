import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Boxes, Search as SearchIcon, PackagePlus, Truck, RotateCcw,
  AlertTriangle, FileBarChart, Tag, Settings, Search, Bell, LogOut,
  Building2, Store, Users, Award, ChevronRight, Container, ArrowLeftRight,
  PackageCheck, Scale, ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { CAP, can } from '../data/permissions.js'
import { REPORTS } from '../data/reports.js'

const NAV = [
  {
    label: 'Overview',
    items: [{ to: '/', icon: LayoutDashboard, text: 'Dashboard', end: true, cap: CAP.VIEW_ONLY }],
  },
  {
    label: 'Operations',
    items: [
      { to: '/receipt', icon: PackagePlus, text: 'Agency Receipt', cap: CAP.AGENCY_RECEIPT },
      { to: '/distribution', icon: Truck, text: 'Distribution', cap: CAP.DISTRIBUTION },
      { to: '/transfer', icon: ArrowLeftRight, text: 'Outlet Transfer', cap: CAP.OUTLET_TRANSFER },
      { to: '/returns', icon: RotateCcw, text: 'Returns & Verify', cap: CAP.RETURN_VERIFY },
      { to: '/agency-return', icon: PackageCheck, text: 'Agency Return', cap: CAP.AGENCY_RETURN },
      { to: '/cylinders', icon: Boxes, text: 'Cylinder Registry', cap: CAP.VIEW_ONLY },
      { to: '/rfid-lookup', icon: SearchIcon, text: 'RFID Lookup', cap: CAP.VIEW_ONLY },
      { to: '/issues', icon: AlertTriangle, text: 'Damage / Issues', cap: CAP.VIEW_ONLY },
    ],
  },
  {
    label: 'Masters',
    items: [
      { to: '/masters/brands', icon: Award, text: 'Brands', cap: CAP.MANAGE_MASTERS },
      { to: '/masters/agencies', icon: Container, text: 'Partner Agencies', cap: CAP.MANAGE_MASTERS },
      { to: '/masters/weights', icon: Scale, text: 'Cylinder Weights', cap: CAP.MANAGE_MASTERS },
      { to: '/masters/warehouses', icon: Building2, text: 'Warehouses', cap: CAP.MANAGE_MASTERS },
      { to: '/masters/outlets', icon: Store, text: 'Outlets', cap: CAP.MANAGE_MASTERS },
      { to: '/masters/users', icon: Users, text: 'Users & Roles', cap: CAP.MANAGE_USERS },
      { to: '/masters/permissions', icon: ShieldCheck, text: 'Roles & Permissions', cap: CAP.MANAGE_USERS },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/reports', icon: FileBarChart, text: 'Reports Overview', end: true, cap: CAP.VIEW_REPORTS },
      { to: '/rfid-history', icon: Tag, text: 'RFID Assignment', cap: CAP.VIEW_ONLY },
    ],
  },
  {
    label: 'Reports',
    // One sidebar entry per report → its own screen at /reports/<key>
    items: REPORTS.map((r) => ({
      to: `/reports/${r.key}`,
      icon: r.icon,
      text: r.name.replace(/ Report$/, ''),
      cap: CAP.VIEW_REPORTS,
    })),
  },
]

function Sidebar() {
  const { user } = useAuth()
  const role = user?.role || 'Auditor'
  const initials = (user?.name || 'A U').split(' ').map((s) => s[0]).slice(0, 2).join('')
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="logo"><Container size={22} /></div>
        <div>
          <h1>Cylinder Tracking</h1>
          <span>LPG Lifecycle System</span>
        </div>
      </div>

      <div style={{ overflowY: 'auto', flex: 1 }}>
        {NAV.map((section) => {
          const items = section.items.filter((i) => can(role, i.cap))
          if (items.length === 0) return null
          return (
            <div className="nav-section" key={section.label}>
              <div className="nav-label">{section.label}</div>
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                >
                  <item.icon size={18} />
                  {item.text}
                </NavLink>
              ))}
            </div>
          )
        })}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="avatar">{initials}</div>
          <div className="meta">
            <strong>{user?.name || 'Admin User'}</strong>
            <small>{user?.role || 'Super Admin'}</small>
          </div>
        </div>
      </div>
    </aside>
  )
}

function Topbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={17} />
        <input placeholder="Search RFID, cylinder, outlet…" />
      </div>
      <div className="topbar-actions">
        <button className="icon-btn"><Bell size={18} /><span className="dot" /></button>
        <button className="icon-btn"><Settings size={18} /></button>
        <button
          className="icon-btn"
          title="Logout"
          onClick={() => { logout(); navigate('/login') }}
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  )
}

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main">
        <Topbar />
        <main className="content">{children}</main>
      </div>
    </div>
  )
}

export { ChevronRight }
