import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { PageHeader } from '../components/ui.jsx'
import { dashboard as dashboardApi } from '../api/keystone.js'
import { useQuery } from '../hooks/useQuery.js'
import { movementTrend as mtMock, brandDistribution as bdMock } from '../data/mockData.js'
import { REPORTS } from '../data/reports.js'

export default function Reports() {
  const navigate = useNavigate()
  const { data: dash } = useQuery(() => dashboardApi.load())
  const movementTrend = dash?.movementTrend?.length ? dash.movementTrend : mtMock
  const brandDistribution = dash?.brandDistribution?.length ? dash.brandDistribution : bdMock

  return (
    <>
      <PageHeader
        crumb={<>Insights › Reports</>}
        title="Reports & Analytics"
        subtitle="Overview — open any report for its full table, chart and export"
      />

      <div className="grid-2" style={{ marginBottom: 22 }}>
        <div className="card">
          <div className="card-head"><h3>Weekly Movement Summary</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={movementTrend} margin={{ left: -18 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="received" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="distributed" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="returned" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Inventory by Brand</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart layout="vertical" data={brandDistribution} margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} width={80} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {brandDistribution.map((e) => <Cell key={e.name} fill={e.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-head" style={{ border: 'none', padding: '0 0 14px' }}>
        <h3 style={{ fontSize: 16, color: 'var(--navy-800)' }}>Report Catalog</h3>
      </div>
      <div className="grid-3">
        {REPORTS.map((r) => (
          <div
            className="card"
            key={r.key}
            style={{ cursor: 'pointer', transition: 'transform .15s, box-shadow .15s' }}
            onClick={() => navigate(`/reports/${r.key}`)}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = 'var(--shadow)' }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '' }}
          >
            <div className="card-body">
              <div className="flex-between">
                <div style={{ width: 44, height: 44, borderRadius: 12, background: r.color, display: 'grid', placeItems: 'center', color: '#fff', marginBottom: 14 }}>
                  <r.icon size={21} />
                </div>
                <ChevronRight size={18} color="#94a3b8" />
              </div>
              <div style={{ fontWeight: 700, color: 'var(--navy-800)', fontSize: 14.5 }}>{r.name}</div>
              <div className="cell-muted" style={{ marginTop: 4, fontSize: 12.5 }}>{r.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
