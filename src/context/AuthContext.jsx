import { createContext, useContext, useState, useEffect } from 'react'
import { auth, ROLE_LABELS } from '../api/keystone.js'
import { setToken, getToken } from '../api/graphql.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('cts_user')
    return saved && getToken() ? JSON.parse(saved) : null
  })
  const [checking, setChecking] = useState(!!getToken())

  const logout = () => {
    auth.logout()
    setToken(null)
    localStorage.removeItem('cts_user')
    setUser(null)
  }

  // On load, validate the stored JWT. If it's expired/invalid the backend
  // silently returns empty data, so we must detect it and force re-login.
  useEffect(() => {
    let active = true
    if (!getToken()) {
      setChecking(false)
      return
    }
    auth
      .me()
      .then((item) => {
        if (!active) return
        if (!item) logout() // token rejected → expired/invalid
      })
      .catch(() => {
        // network error (backend restarting): keep session, don't log out
      })
      .finally(() => active && setChecking(false))
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Real login against the Keystone GraphQL API.
  const login = async ({ email, password }) => {
    const res = await auth.login(email, password)
    const u = {
      name: res.name,
      email: res.email,
      username: res.email,
      role: ROLE_LABELS[res.role] || 'Viewer',
      keystoneRole: res.role,
      location: '—',
    }
    localStorage.setItem('cts_user', JSON.stringify(u))
    setUser(u)
    return u
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, checking }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
