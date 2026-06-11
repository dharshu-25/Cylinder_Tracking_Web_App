// ============================================================
// Role-Based Access Control — mirrors Planning Doc §4
// RFID *scanning* is mobile-only; the web app uses manual
// entry / lookup-by-RFID-number / monitor views.
// ============================================================

// Capabilities (actions a role may perform on the web app)
export const CAP = {
  MANAGE_MASTERS: 'manage_masters',     // brands, agencies, weights, warehouses, outlets
  MANAGE_USERS: 'manage_users',         // users, roles & permissions
  AGENCY_RECEIPT: 'agency_receipt',     // Agency → Warehouse receipt + RFID assign
  DISTRIBUTION: 'distribution',         // Warehouse → Outlet
  OUTLET_TRANSFER: 'outlet_transfer',   // Outlet → Outlet
  RETURN_VERIFY: 'return_verify',       // Outlet → Warehouse return verification
  AGENCY_RETURN: 'agency_return',       // Approve agency return
  LOG_ISSUE: 'log_issue',               // Damage / issue logging
  VIEW_REPORTS: 'view_reports',         // Reports & dashboards
  VIEW_ONLY: 'view_only',               // Registry / lookup / history (read)
}

// Role → capabilities (from §4 permission matrix; web-facing roles)
const ROLE_CAPS = {
  'Super Admin': Object.values(CAP),
  'Office Admin': [CAP.MANAGE_MASTERS, CAP.MANAGE_USERS, CAP.AGENCY_RETURN, CAP.LOG_ISSUE, CAP.VIEW_REPORTS, CAP.VIEW_ONLY],
  'Warehouse Manager': [CAP.AGENCY_RECEIPT, CAP.DISTRIBUTION, CAP.RETURN_VERIFY, CAP.AGENCY_RETURN, CAP.LOG_ISSUE, CAP.VIEW_REPORTS, CAP.VIEW_ONLY],
  'Outlet Manager': [CAP.DISTRIBUTION, CAP.OUTLET_TRANSFER, CAP.LOG_ISSUE, CAP.VIEW_ONLY],
  // Keystone roles
  'Operator': [CAP.AGENCY_RECEIPT, CAP.DISTRIBUTION, CAP.OUTLET_TRANSFER, CAP.RETURN_VERIFY, CAP.LOG_ISSUE, CAP.VIEW_ONLY],
  'Viewer': [CAP.VIEW_REPORTS, CAP.VIEW_ONLY],
  'Auditor': [CAP.VIEW_REPORTS, CAP.VIEW_ONLY],
}

export function can(role, cap) {
  const caps = ROLE_CAPS[role] || ROLE_CAPS['Auditor']
  return caps.includes(cap)
}

export function capsFor(role) {
  return ROLE_CAPS[role] || []
}
