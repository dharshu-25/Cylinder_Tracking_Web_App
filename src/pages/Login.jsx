import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Mail, Lock, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { Field } from '../components/ui.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@cylinder.local')
  const [password, setPassword] = useState('ChangeMe@12345')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ email, password })
      navigate('/')
    } catch (err) {
      setError(err.message || 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-shell">
      <div className="login-hero">
        <div className="hero-brand">
          <div className="logo"><Container size={26} /></div>
          <strong style={{ fontSize: 18 }}>Cylinder Tracking System</strong>
        </div>

        <div>
          <h1>Track every LPG cylinder, end to end.</h1>
          <p>
            RFID-powered lifecycle tracking from agency to warehouse, to outlets and back —
            real-time, role-based, and fully auditable.
          </p>
          <div className="hero-flow" style={{ marginTop: 22 }}>
            {['Agency', 'Warehouse', 'Outlet', 'Transfer', 'Return', 'Agency Return'].map((s, i) => (
              <span key={s}>{i + 1}. {s}</span>
            ))}
          </div>
        </div>

        <div className="hero-stats">
          <div className="hs"><strong>1,284</strong><span>Cylinders tracked</span></div>
          <div className="hs"><strong>16</strong><span>Active outlets</span></div>
          <div className="hs"><strong>99.9%</strong><span>RFID accuracy</span></div>
        </div>
      </div>

      <div className="login-form-side">
        <form className="login-card" onSubmit={submit}>
          <h2>Welcome back 👋</h2>
          <p className="muted">Sign in to your operations console</p>

          <Field label="Email" required>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 13, top: 13, color: '#94a3b8' }} />
              <input
                style={{ paddingLeft: 38 }}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>
          </Field>

          <Field label="Password" required>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 13, top: 13, color: '#94a3b8' }} />
              <input
                style={{ paddingLeft: 38 }}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </Field>

          {error && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', borderRadius: 10, padding: '10px 14px', fontSize: 13, marginBottom: 16 }}>
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 13, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Signing in…' : 'Sign In'} <ArrowRight size={17} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 7, justifyContent: 'center', marginTop: 18, color: '#94a3b8', fontSize: 12 }}>
            <ShieldCheck size={14} /> Secured with JWT & role-based access
          </div>
        </form>
      </div>
    </div>
  )
}
