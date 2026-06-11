import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  Boxes, Warehouse, Store, Tag, AlertTriangle, ArrowRight, Loader2,
} from 'lucide-react'
import { PageHeader, StatCard, Badge } from '../components/ui.jsx'
import { kpis as kpisMock, movementTrend as mtMock, brandDistribution as bdMock, statusBreakdown as sbMock } from '../data/mockData.js'
import { dashboard as dashboardApi, cylinders as cylindersApi } from '../api/keystone.js'
import { useQuery } from '../hooks/useQuery.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Dashboard() {
  const { user } = useAuth()
  const { data, loading } = useQuery(() => dashboardApi.load())
  const { data: cylList } = useQuery(() => cylindersApi.list())

  const kpis = data?.kpis || kpisMock
  const movementTrend = data?.movementTrend?.length ? data.movementTrend : mtMock
  const brandDistribution = data?.brandDistribution?.length ? data.brandDistribution : bdMock
  const statusBreakdown = data?.statusBreakdown || sbMock
  const recent = (cylList || []).slice(0, 6)

  if (loading && !data) {
    return (
      <div className="empty-state" style={{ paddingTop: 120 }}>
        <Loader2 size={36} style={{ animation: 'spin 1s linear infinite' }} />
        <div>Loading dashboard…</div>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        crumb={<>Home <ArrowRight size={12} /> Dashboard</>}
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Admin'}`}
        subtitle="Real-time overview of your LPG cylinder operations"
        actions={
          <>
            <button className="btn btn-ghost">Export</button>
            <button className="btn btn-primary">+ New Receipt</button>
          </>
        }
      />

      <div className="stat-grid">
        <StatCard icon={Boxes} value={kpis.totalCylinders.toLocaleString()} label="Total Cylinders" color="#4f46e5" trend={{ dir: 'up', text: '8.2% this month' }} />
        <StatCard icon={Tag} value={kpis.inWarehouse} label="Assigned" color="#3b82f6" trend={{ dir: 'up', text: '3.1%' }} />
        <StatCard icon={Store} value={kpis.atOutlets} label="At Outlet" color="#10b981" trend={{ dir: 'up', text: '5.4%' }} />
        <StatCard icon={Warehouse} value={kpis.rfidAvailable} label="Available" color="#8b5cf6" />
        <StatCard icon={AlertTriangle} value={kpis.openIssues} label="Open Issues" color="#ef4444" trend={{ dir: 'down', text: '12%' }} />
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Movement Trend</h3>
              <div className="sub">Cylinders received, distributed & returned — last 7 days</div>
            </div>
            <div className="pill-tabs">
              <button className="pill-tab active">Week</button>
              <button className="pill-tab">Month</button>
            </div>
          </div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={290}>
              <AreaChart data={movementTrend} margin={{ left: -18, right: 8 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Area type="monotone" dataKey="received" stroke="#4f46e5" strokeWidth={2.5} fill="url(#g1)" name="Received" />
                <Area type="monotone" dataKey="distributed" stroke="#10b981" strokeWidth={2.5} fill="url(#g2)" name="Distributed" />
                <Area type="monotone" dataKey="returned" stroke="#f59e0b" strokeWidth={2.5} fill="url(#g3)" name="Returned" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Status Breakdown</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie data={statusBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={58} outerRadius={88} paddingAngle={3}>
                  {statusBreakdown.map((e) => <Cell key={e.name} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ marginTop: 8 }}>
              {statusBreakdown.map((s) => (
                <div key={s.name} className="flex-between" style={{ padding: '6px 0', fontSize: 13 }}>
                  <span className="flex gap-8" style={{ alignItems: 'center' }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: s.color }} /> {s.name}
                  </span>
                  <strong>{s.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-head">
            <h3>Recent Cylinder Activity</h3>
            <a href="/cylinders" className="btn btn-soft btn-sm">View all <ArrowRight size={14} /></a>
          </div>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr><th>RFID</th><th>Brand</th><th>Location</th><th>Gas (kg)</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recent.map((c) => (
                  <tr key={c.id}>
                    <td className="cell-mono">{c.rfid}</td>
                    <td className="cell-strong">{c.brand}</td>
                    <td className="cell-muted">{c.outlet !== '—' ? c.outlet : 'Warehouse'}</td>
                    <td>{c.remainingGas}</td>
                    <td><Badge value={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Cylinders by Brand</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={brandDistribution} margin={{ left: -18, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11.5, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} name="Cylinders">
                  {brandDistribution.map((e) => <Cell key={e.name} fill={e.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  )
}
