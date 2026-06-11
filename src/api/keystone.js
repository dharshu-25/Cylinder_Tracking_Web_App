// ============================================================
// Keystone API layer — maps Keystone GraphQL <-> frontend shapes.
// Each "resource" exposes { fetch, create, update, remove } used by
// the generic MasterTable. Read helpers power the data screens.
// ============================================================
import { gql, setToken } from './graphql'

// ---- enum <-> label maps ----
export const ROLE_LABELS = {
  SUPER_ADMIN: 'Super Admin',
  WAREHOUSE_MANAGER: 'Warehouse Manager',
  OUTLET_MANAGER: 'Outlet Manager',
  OPERATOR: 'Operator',
  VIEWER: 'Viewer',
}
export const ROLE_ENUMS = Object.fromEntries(Object.entries(ROLE_LABELS).map(([k, v]) => [v, k]))

const STATUS_LABELS = { ASSIGNED: 'Assigned', AT_OUTLET: 'At Outlet', AVAILABLE: 'Available' }
const ISSUE_TYPE_LABELS = { LEAKAGE: 'Leakage', LOW_WEIGHT: 'Low Weight', DAMAGE: 'Damage', RFID_ISSUE: 'RFID Issue', OTHER: 'Other' }
const ISSUE_TYPE_ENUMS = Object.fromEntries(Object.entries(ISSUE_TYPE_LABELS).map(([k, v]) => [v, k]))
const ISSUE_STATUS_LABELS = { OPEN: 'Open', INVESTIGATING: 'Investigating', RESOLVED: 'Resolved' }

const st = (isActive) => (isActive ? 'Active' : 'Inactive')
const active = (status) => status !== 'Inactive'

// ---- auth ----
export const auth = {
  login: async (email, password) => {
    const d = await gql(
      `mutation($e:String!,$p:String!){ login(email:$e,password:$p){ token id name email role } }`,
      { e: email, p: password }
    )
    if (!d?.login?.token) throw new Error('Login failed')
    setToken(d.login.token)
    return { ...d.login, roleLabel: ROLE_LABELS[d.login.role] || 'Viewer' }
  },
  logout: async () => {
    try { await gql(`mutation{ logout }`) } catch {}
    setToken(null)
  },
  // Validate the current token; returns the user or null if expired/invalid.
  me: async () => {
    const d = await gql(`query { authenticatedItem { __typename ... on User { id name email role } } }`)
    return d?.authenticatedItem ?? null
  },
}

// resolve a record id by unique name
async function resolveId(listQueryField, name) {
  if (!name) return null
  const d = await gql(`query($n:String!){ ${listQueryField}(where:{ name:{ equals:$n } }, take:1){ id } }`, { n: name })
  return d?.[listQueryField]?.[0]?.id ?? null
}

// ============================================================
// MASTER RESOURCES
// ============================================================
export const brandResource = {
  fetch: async () => {
    const d = await gql(`query{ brands(orderBy:[{ name: asc }]){ id name standardWeight agencyCount isActive } }`)
    return d.brands.map((b) => ({
      id: b.id, name: b.name, standardWeight: b.standardWeight,
      agencies: b.agencyCount, status: st(b.isActive),
    }))
  },
  create: (f) => gql(
    `mutation($d:BrandCreateInput!){ createBrand(data:$d){ id } }`,
    { d: { name: f.name, standardWeight: String(f.standardWeight ?? 0), isActive: active(f.status) } }
  ),
  update: (id, f) => gql(
    `mutation($id:ID!,$d:BrandUpdateInput!){ updateBrand(where:{id:$id}, data:$d){ id } }`,
    { id, d: { name: f.name, standardWeight: String(f.standardWeight ?? 0), isActive: active(f.status) } }
  ),
  remove: (id) => gql(`mutation($id:ID!){ deleteBrand(where:{id:$id}){ id } }`, { id }),
}

export const agencyResource = {
  fetch: async () => {
    const d = await gql(`query{ partnerAgencies(orderBy:[{ name: asc }]){ id name contactPerson phone email isActive brand{ name } } }`)
    return d.partnerAgencies.map((a) => ({
      id: a.id, name: a.name, brand: a.brand?.name ?? '—',
      contact: a.contactPerson, phone: a.phone, status: st(a.isActive),
    }))
  },
  create: async (f) => {
    const brandId = await resolveId('brands', f.brand)
    return gql(`mutation($d:PartnerAgencyCreateInput!){ createPartnerAgency(data:$d){ id } }`, {
      d: { name: f.name, contactPerson: f.contact, phone: f.phone, isActive: active(f.status),
        ...(brandId ? { brand: { connect: { id: brandId } } } : {}) },
    })
  },
  update: async (id, f) => {
    const brandId = await resolveId('brands', f.brand)
    return gql(`mutation($id:ID!,$d:PartnerAgencyUpdateInput!){ updatePartnerAgency(where:{id:$id}, data:$d){ id } }`, {
      id, d: { name: f.name, contactPerson: f.contact, phone: f.phone, isActive: active(f.status),
        ...(brandId ? { brand: { connect: { id: brandId } } } : {}) },
    })
  },
  remove: (id) => gql(`mutation($id:ID!){ deletePartnerAgency(where:{id:$id}){ id } }`, { id }),
}

export const warehouseResource = {
  fetch: async () => {
    const d = await gql(`query{ warehouses(orderBy:[{ name: asc }]){ id name code location managerName isActive outletsCount } }`)
    return d.warehouses.map((w) => ({
      id: w.id, name: w.name, code: w.code, location: w.location,
      manager: w.managerName, outlets: w.outletsCount, status: st(w.isActive),
    }))
  },
  create: (f) => gql(`mutation($d:WarehouseCreateInput!){ createWarehouse(data:$d){ id } }`, {
    d: { name: f.name, code: f.code, location: f.location, managerName: f.manager, isActive: active(f.status) },
  }),
  update: (id, f) => gql(`mutation($id:ID!,$d:WarehouseUpdateInput!){ updateWarehouse(where:{id:$id}, data:$d){ id } }`, {
    id, d: { name: f.name, code: f.code, location: f.location, managerName: f.manager, isActive: active(f.status) },
  }),
  remove: (id) => gql(`mutation($id:ID!){ deleteWarehouse(where:{id:$id}){ id } }`, { id }),
}

export const outletResource = {
  fetch: async () => {
    const d = await gql(`query{ outlets(orderBy:[{ name: asc }]){ id name code managerName phone isActive warehouse{ name } } }`)
    return d.outlets.map((o) => ({
      id: o.id, name: o.name, code: o.code, warehouse: o.warehouse?.name ?? '—',
      manager: o.managerName, phone: o.phone, status: st(o.isActive),
    }))
  },
  create: async (f) => {
    const whId = await resolveId('warehouses', f.warehouse)
    return gql(`mutation($d:OutletCreateInput!){ createOutlet(data:$d){ id } }`, {
      d: { name: f.name, code: f.code, managerName: f.manager, phone: f.phone, isActive: active(f.status),
        ...(whId ? { warehouse: { connect: { id: whId } } } : {}) },
    })
  },
  update: async (id, f) => {
    const whId = await resolveId('warehouses', f.warehouse)
    return gql(`mutation($id:ID!,$d:OutletUpdateInput!){ updateOutlet(where:{id:$id}, data:$d){ id } }`, {
      id, d: { name: f.name, code: f.code, managerName: f.manager, phone: f.phone, isActive: active(f.status),
        ...(whId ? { warehouse: { connect: { id: whId } } } : {}) },
    })
  },
  remove: (id) => gql(`mutation($id:ID!){ deleteOutlet(where:{id:$id}){ id } }`, { id }),
}

export const userResource = {
  fetch: async () => {
    const d = await gql(`query{ users(orderBy:[{ name: asc }]){ id name email role phone isActive } }`)
    return d.users.map((u) => ({
      id: u.id, name: u.name, username: u.email, role: ROLE_LABELS[u.role] || u.role,
      location: '—', phone: u.phone, status: st(u.isActive),
    }))
  },
  create: (f) => gql(`mutation($d:UserCreateInput!){ createUser(data:$d){ id } }`, {
    d: { name: f.name, email: f.username, password: f.password || 'ChangeMe@123',
      role: ROLE_ENUMS[f.role] || 'VIEWER', phone: f.phone, isActive: active(f.status) },
  }),
  update: (id, f) => gql(`mutation($id:ID!,$d:UserUpdateInput!){ updateUser(where:{id:$id}, data:$d){ id } }`, {
    id, d: { name: f.name, email: f.username, role: ROLE_ENUMS[f.role] || 'VIEWER',
      phone: f.phone, isActive: active(f.status), ...(f.password ? { password: f.password } : {}) },
  }),
  remove: (id) => gql(`mutation($id:ID!){ deleteUser(where:{id:$id}){ id } }`, { id }),
}

// Cylinder Weight Master — one ACTIVE config per brand (gas auto = total − tare).
const wcStatus = (s) => (s === 'ACTIVE' ? 'Active' : 'Superseded')
export const weightConfigResource = {
  fetch: async () => {
    const d = await gql(`query{ cylinderWeightConfigs(where:{ status:{ equals: ACTIVE } }, orderBy:[{ effectiveDate: desc }]){
      id totalWeight tareWeight gasWeight status brand{ name }
    } }`)
    return d.cylinderWeightConfigs.map((c) => ({
      id: c.id, brand: c.brand?.name ?? '—',
      totalWeight: c.totalWeight, tareWeight: c.tareWeight, defaultGas: c.gasWeight,
      status: wcStatus(c.status),
    }))
  },
  create: async (f) => {
    const brandId = await resolveId('brands', f.brand)
    // gasWeight is auto-calculated server-side from total − tare.
    return gql(`mutation($d:CylinderWeightConfigCreateInput!){ createCylinderWeightConfig(data:$d){ id } }`, {
      d: {
        totalWeight: String(f.totalWeight ?? 0), tareWeight: String(f.tareWeight ?? 0), status: 'ACTIVE',
        ...(brandId ? { brand: { connect: { id: brandId } } } : {}),
      },
    })
  },
  update: (id, f) => gql(`mutation($id:ID!,$d:CylinderWeightConfigUpdateInput!){ updateCylinderWeightConfig(where:{id:$id}, data:$d){ id } }`, {
    id, d: { totalWeight: String(f.totalWeight ?? 0), tareWeight: String(f.tareWeight ?? 0) },
  }),
  remove: (id) => gql(`mutation($id:ID!){ deleteCylinderWeightConfig(where:{id:$id}){ id } }`, { id }),
}

// ============================================================
// OPERATIONAL READS
// ============================================================
export const cylinders = {
  list: async () => {
    const d = await gql(`query{ cylinders(orderBy:[{ rfidNumber: asc }]){
      id rfidNumber tareWeight currentWeight remainingGas currentStatus
      brand{ name } agency{ name } currentOutlet{ name }
    } }`)
    return d.cylinders.map((c) => ({
      id: c.id, rfid: c.rfidNumber, brand: c.brand?.name ?? '—', agency: c.agency?.name ?? '—',
      outlet: c.currentOutlet?.name ?? '—', tareWeight: c.tareWeight, currentWeight: c.currentWeight,
      remainingGas: c.remainingGas ?? 0, status: STATUS_LABELS[c.currentStatus] || c.currentStatus,
    }))
  },
  lookup: async (rfid) => {
    const d = await gql(`query($r:String!){ cylinders(where:{ rfidNumber:{ equals:$r } }, take:1){
      id rfidNumber tareWeight currentWeight remainingGas currentStatus updatedAt
      brand{ name } agency{ name } currentOutlet{ name }
      movements(orderBy:[{ createdAt: desc }], take:20){ movementType fromLocation toLocation createdAt user{ name } }
    } }`, { r: rfid })
    const c = d.cylinders?.[0]
    if (!c) return null
    return {
      id: c.id, rfid: c.rfidNumber, brand: c.brand?.name ?? '—', agency: c.agency?.name ?? '—',
      outlet: c.currentOutlet?.name ?? '—', tareWeight: c.tareWeight, currentWeight: c.currentWeight,
      remainingGas: c.remainingGas ?? 0, rfidStatus: STATUS_LABELS[c.currentStatus],
      status: STATUS_LABELS[c.currentStatus], updatedAt: c.updatedAt,
      movements: (c.movements || []).map((m) => ({
        type: m.movementType, from: m.fromLocation ?? '—', to: m.toLocation ?? '—',
        user: m.user?.name ?? 'System', date: m.createdAt, done: true,
      })),
    }
  },
}

export const issues = {
  list: async () => {
    const d = await gql(`query{ issues(orderBy:[{ reportDate: desc }]){
      id issueNumber rfidNumber issueType status reportDate remarks currentLocation
      brand{ name } reportedBy{ name }
    } }`)
    return d.issues.map((i) => ({
      id: i.id, rfid: i.rfidNumber, brand: i.brand?.name ?? '—', outlet: i.currentLocation ?? '—',
      type: ISSUE_TYPE_LABELS[i.issueType] || i.issueType, user: i.reportedBy?.name ?? '—',
      date: i.reportDate, remarks: i.remarks, status: ISSUE_STATUS_LABELS[i.status] || i.status,
    }))
  },
  create: async (f) => {
    const brandId = await resolveId('brands', f.brand)
    return gql(`mutation($d:IssueCreateInput!){ createIssue(data:$d){ id } }`, {
      d: { rfidNumber: f.rfid, issueType: ISSUE_TYPE_ENUMS[f.type] || 'OTHER', remarks: f.remarks,
        currentLocation: f.outlet, ...(brandId ? { brand: { connect: { id: brandId } } } : {}) },
    })
  },
}

// ============================================================
// CYLINDER LOOKUP + WEIGHT CONFIG (used by operation screens)
// ============================================================
async function cylinderByRfid(rfid) {
  const d = await gql(
    `query($r:String!){ cylinders(where:{ rfidNumber:{ equals:$r } }, take:1){
      id rfidNumber tareWeight currentWeight remainingGas currentStatus
      brand{ id name } agency{ id name } currentOutlet{ id name }
    } }`,
    { r: rfid }
  )
  const c = d.cylinders?.[0]
  if (!c) return null
  return {
    id: c.id, rfid: c.rfidNumber,
    brandId: c.brand?.id ?? null, brand: c.brand?.name ?? '—',
    agencyId: c.agency?.id ?? null, agency: c.agency?.name ?? '—',
    outletId: c.currentOutlet?.id ?? null, outlet: c.currentOutlet?.name ?? '—',
    tareWeight: c.tareWeight ?? 0, currentWeight: c.currentWeight ?? 0, remainingGas: c.remainingGas ?? 0,
    status: STATUS_LABELS[c.currentStatus] || c.currentStatus,
  }
}

async function weightConfigForBrand(brandId) {
  const d = await gql(
    `query($b:ID!){ cylinderWeightConfigs(where:{ brand:{ id:{ equals:$b } }, status:{ equals:ACTIVE } }, take:1){ totalWeight tareWeight gasWeight } }`,
    { b: brandId }
  )
  const c = d.cylinderWeightConfigs?.[0]
  const p = (v, dflt) => (v == null ? dflt : (parseFloat(v) || dflt))
  if (!c) return { tare: 3, standard: 19, gas: 16 }
  return { tare: p(c.tareWeight, 3), standard: p(c.totalWeight, 19), gas: p(c.gasWeight, 16) }
}

// ============================================================
// TRANSACTION OPERATIONS (persist to DB → fire backend hooks)
// ============================================================
export const operations = {
  lookup: cylinderByRfid,
  weightConfigForBrand,

  receipt: async ({ rfid, brandId, agencyId, warehouseId, cost = 0, weight, tareWeight }) => {
    let cyl = await cylinderByRfid(rfid)
    const tare = tareWeight != null ? tareWeight : (await weightConfigForBrand(brandId)).tare
    if (!cyl) {
      const created = await gql(
        `mutation($d:CylinderCreateInput!){ createCylinder(data:$d){ id } }`,
        { d: {
          rfidNumber: rfid, brand: { connect: { id: brandId } }, agency: { connect: { id: agencyId } },
          tareWeight: String(tare), currentWeight: String(weight), purchaseCost: String(cost || 0), currentStatus: 'ASSIGNED',
        } }
      )
      cyl = { id: created.createCylinder.id }
    } else {
      await gql(`mutation($id:ID!,$t:String!){ updateCylinder(where:{id:$id}, data:{ tareWeight:$t }){ id } }`, { id: cyl.id, t: String(tare) })
    }
    await gql(
      `mutation($d:AgencyReceiptCreateInput!){ createAgencyReceipt(data:$d){ receiptNumber } }`,
      { d: {
        agency: { connect: { id: agencyId } }, warehouse: { connect: { id: warehouseId } },
        items: { create: [{ cylinder: { connect: { id: cyl.id } }, rfidNumber: rfid, weight: String(weight), purchaseCost: String(cost || 0) }] },
      } }
    )
  },

  distribute: async ({ rfid, warehouseId, outletId }) => {
    const cyl = await cylinderByRfid(rfid)
    if (!cyl) throw new Error(`Cylinder ${rfid} not found. Register it via Agency Receipt first.`)
    await gql(
      `mutation($d:DistributionCreateInput!){ createDistribution(data:$d){ distributionNumber } }`,
      { d: {
        warehouse: { connect: { id: warehouseId } }, outlet: { connect: { id: outletId } },
        items: { create: [{ cylinder: { connect: { id: cyl.id } }, rfidNumber: rfid }] },
      } }
    )
  },

  transfer: async ({ rfid, sourceOutletId, destinationOutletId, sourceUserId, destUserId }) => {
    const cyl = await cylinderByRfid(rfid)
    if (!cyl) throw new Error(`Cylinder ${rfid} not found.`)
    await gql(
      `mutation($d:OutletTransferCreateInput!){ createOutletTransfer(data:$d){ transferNumber } }`,
      { d: {
        sourceOutlet: { connect: { id: sourceOutletId } }, destinationOutlet: { connect: { id: destinationOutletId } },
        ...(sourceUserId ? { sourceUser: { connect: { id: sourceUserId } } } : {}),
        ...(destUserId ? { destinationUser: { connect: { id: destUserId } } } : {}),
        cylinders: { connect: [{ id: cyl.id }] },
      } }
    )
  },

  returnCylinder: async ({ rfid, outletId, warehouseId, currentWeight, tareWeight }) => {
    const cyl = await cylinderByRfid(rfid)
    if (!cyl) throw new Error(`Cylinder ${rfid} not found.`)
    await gql(
      `mutation($d:ReturnCreateInput!){ createReturn(data:$d){ returnNumber } }`,
      { d: {
        outlet: { connect: { id: outletId } }, warehouse: { connect: { id: warehouseId } },
        items: { create: [{ cylinder: { connect: { id: cyl.id } }, rfidNumber: rfid, verifiedWeight: String(currentWeight) }] },
      } }
    )
    const gas = Math.max(0, +(currentWeight - tareWeight).toFixed(2))
    return { accepted: gas <= 0, remainingGas: gas }
  },
}

// ============================================================
// TRANSACTION HISTORY (load saved records from DB)
// ============================================================
const fmt = (iso) => { try { return new Date(iso).toLocaleString() } catch { return iso || '—' } }

export const history = {
  receipts: async () => {
    const d = await gql(`query{ agencyReceipts(orderBy:[{ receiptDate: desc }], take:100){ id receiptNumber receiptDate quantity agency{ name } warehouse{ name } items{ rfidNumber weight } } }`)
    return d.agencyReceipts.map((r) => ({
      id: r.id, number: r.receiptNumber, date: fmt(r.receiptDate), agency: r.agency?.name ?? '—',
      warehouse: r.warehouse?.name ?? '—', qty: r.quantity ?? (r.items?.length || 0),
      rfids: (r.items || []).map((i) => i.rfidNumber).join(', '),
    }))
  },
  distributions: async () => {
    const d = await gql(`query{ distributions(orderBy:[{ date: desc }], take:100){ id distributionNumber date quantity warehouse{ name } outlet{ name } items{ rfidNumber } } }`)
    return d.distributions.map((r) => ({
      id: r.id, number: r.distributionNumber, date: fmt(r.date), warehouse: r.warehouse?.name ?? '—',
      outlet: r.outlet?.name ?? '—', qty: r.quantity ?? (r.items?.length || 0),
      rfids: (r.items || []).map((i) => i.rfidNumber).join(', '),
    }))
  },
  transfers: async () => {
    const d = await gql(`query{ outletTransfers(orderBy:[{ transferDate: desc }], take:100){ id transferNumber transferDate sourceOutlet{ name } destinationOutlet{ name } destinationUser{ name } cylinders{ rfidNumber } } }`)
    return d.outletTransfers.map((r) => ({
      id: r.id, number: r.transferNumber, date: fmt(r.transferDate), from: r.sourceOutlet?.name ?? '—',
      to: r.destinationOutlet?.name ?? '—', user: r.destinationUser?.name ?? '—',
      rfids: (r.cylinders || []).map((c) => c.rfidNumber).join(', '),
    }))
  },
  returns: async () => {
    const d = await gql(`query{ returns(orderBy:[{ returnDate: desc }], take:100){ id returnNumber returnDate outlet{ name } items{ rfidNumber result remainingGas } } }`)
    return d.returns.flatMap((r) =>
      (r.items || []).map((i, idx) => ({
        id: `${r.id}-${idx}`, number: r.returnNumber, date: fmt(r.returnDate), outlet: r.outlet?.name ?? '—',
        rfid: i.rfidNumber, remainingGas: i.remainingGas ?? 0,
        result: i.result === 'ACCEPTED' ? 'Accepted' : i.result === 'REJECTED' ? 'Rejected' : '—',
      }))
    )
  },
}

// RFID assignment history — live from cylinders. Reflects every receipt,
// distribution, transfer and return done on web OR mobile.
const fmtDate = (iso) => { try { return new Date(iso).toISOString().slice(0, 10) } catch { return iso || '—' } }
export const rfidHistory = {
  list: async () => {
    const d = await gql(`query{ cylinders(orderBy:[{ updatedAt: desc }]){
      id rfidNumber currentStatus createdAt updatedAt
      brand{ name } agency{ name } currentOutlet{ name }
    } }`)
    return d.cylinders.map((c) => ({
      id: c.id, rfid: c.rfidNumber,
      brand: c.brand?.name ?? '—', agency: c.agency?.name ?? '—',
      outlet: c.currentOutlet?.name ?? '—',
      assignedDate: fmtDate(c.createdAt),
      releasedDate: c.currentStatus === 'AVAILABLE' ? fmtDate(c.updatedAt) : '—',
      status: STATUS_LABELS[c.currentStatus] || c.currentStatus,
    }))
  },
}

// ============================================================
// REPORTS
// ============================================================
export const reports = {
  generate: async ({ reportType, format = 'JSON', filter = {} }) => {
    const d = await gql(
      `query($t:ReportType!, $f:ExportFormat, $flt:ReportFilter){
        generateReport(reportType:$t, format:$f, filter:$flt){
          rowCount
          rows
          file { filename mimeType base64 }
        }
      }`,
      { t: reportType, f: format, flt: filter }
    )
    return d.generateReport
  },
}

// ============================================================
// DASHBOARD
// ============================================================
export const dashboard = {
  load: async () => {
    const d = await gql(`query{
      dashboardStats{ totalCylinders filledCylinders emptyCylinders warehouseStock outletStock inTransit damagedCylinders leakageCount lowWeightCount openIssues }
      brandWiseDistribution{ brand count }
      dailyMovementStats(days:7){ date agencyReceipt distribution returned }
    }`)
    const s = d.dashboardStats
    const COLORS = ['#4f46e5', '#06b6d4', '#f59e0b', '#10b981', '#8b5cf6']
    return {
      kpis: {
        totalCylinders: s.totalCylinders, inWarehouse: s.warehouseStock, atOutlets: s.outletStock,
        rfidAvailable: s.emptyCylinders, pendingReturns: s.inTransit, openIssues: s.openIssues,
      },
      statusBreakdown: [
        { name: 'Assigned', value: s.warehouseStock, color: '#3b82f6' },
        { name: 'At Outlet', value: s.outletStock, color: '#10b981' },
        { name: 'Available', value: s.emptyCylinders, color: '#8b5cf6' },
      ],
      brandDistribution: d.brandWiseDistribution.map((b, i) => ({ name: b.brand, value: b.count, color: COLORS[i % COLORS.length] })),
      movementTrend: d.dailyMovementStats.map((m) => ({
        day: new Date(m.date).toLocaleDateString('en', { weekday: 'short' }),
        received: m.agencyReceipt, distributed: m.distribution, returned: m.returned,
      })),
    }
  },
}
