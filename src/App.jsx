import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import { can } from './data/permissions.js'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import CylinderRegistry from './pages/CylinderRegistry.jsx'
import RfidLookup from './pages/RfidLookup.jsx'
import Receipt from './pages/Receipt.jsx'
import Distribution from './pages/Distribution.jsx'
import OutletTransfer from './pages/OutletTransfer.jsx'
import Returns from './pages/Returns.jsx'
import AgencyReturn from './pages/AgencyReturn.jsx'
import Issues from './pages/Issues.jsx'
import RfidHistory from './pages/RfidHistory.jsx'
import Reports from './pages/Reports.jsx'
import ReportDetail from './pages/ReportDetail.jsx'
import { Brands, Agencies, CylinderWeights, Warehouses, Outlets, UsersPage, RolePermissions } from './pages/Masters.jsx'
import { CAP } from './data/permissions.js'

function Protected({ children, cap }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (cap && !can(user.role, cap)) return <Navigate to="/" replace />
  return <Layout>{children}</Layout>
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Protected><Dashboard /></Protected>} />

      {/* Operations */}
      <Route path="/receipt" element={<Protected cap={CAP.AGENCY_RECEIPT}><Receipt /></Protected>} />
      <Route path="/distribution" element={<Protected cap={CAP.DISTRIBUTION}><Distribution /></Protected>} />
      <Route path="/transfer" element={<Protected cap={CAP.OUTLET_TRANSFER}><OutletTransfer /></Protected>} />
      <Route path="/returns" element={<Protected cap={CAP.RETURN_VERIFY}><Returns /></Protected>} />
      <Route path="/agency-return" element={<Protected cap={CAP.AGENCY_RETURN}><AgencyReturn /></Protected>} />
      <Route path="/cylinders" element={<Protected cap={CAP.VIEW_ONLY}><CylinderRegistry /></Protected>} />
      <Route path="/rfid-lookup" element={<Protected cap={CAP.VIEW_ONLY}><RfidLookup /></Protected>} />
      <Route path="/issues" element={<Protected cap={CAP.VIEW_ONLY}><Issues /></Protected>} />

      {/* Masters */}
      <Route path="/masters/brands" element={<Protected cap={CAP.MANAGE_MASTERS}><Brands /></Protected>} />
      <Route path="/masters/agencies" element={<Protected cap={CAP.MANAGE_MASTERS}><Agencies /></Protected>} />
      <Route path="/masters/weights" element={<Protected cap={CAP.MANAGE_MASTERS}><CylinderWeights /></Protected>} />
      <Route path="/masters/warehouses" element={<Protected cap={CAP.MANAGE_MASTERS}><Warehouses /></Protected>} />
      <Route path="/masters/outlets" element={<Protected cap={CAP.MANAGE_MASTERS}><Outlets /></Protected>} />
      <Route path="/masters/users" element={<Protected cap={CAP.MANAGE_USERS}><UsersPage /></Protected>} />
      <Route path="/masters/permissions" element={<Protected cap={CAP.MANAGE_USERS}><RolePermissions /></Protected>} />

      {/* Insights */}
      <Route path="/rfid-history" element={<Protected cap={CAP.VIEW_ONLY}><RfidHistory /></Protected>} />
      <Route path="/reports" element={<Protected cap={CAP.VIEW_REPORTS}><Reports /></Protected>} />
      <Route path="/reports/:key" element={<Protected cap={CAP.VIEW_REPORTS}><ReportDetail /></Protected>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
