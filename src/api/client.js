// ============================================================
// API client — swap MOCK to false to hit the Node backend.
// All screens import from mockData today; this layer is the
// single place to wire real HTTP calls when the backend is up.
// ============================================================
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`API ${res.status}: ${res.statusText}`)
  return res.status === 204 ? null : res.json()
}

export const api = {
  // Auth
  login: (creds) => request('/auth/login', { method: 'POST', body: creds }),
  // Masters
  brands: () => request('/brands'),
  agencies: () => request('/agencies'),
  warehouses: () => request('/warehouses'),
  outlets: () => request('/outlets'),
  users: () => request('/users'),
  // Operations
  cylinders: (q = '') => request(`/cylinders${q}`),
  rfidLookup: (rfid) => request(`/rfid/${rfid}`),
  receipt: (payload) => request('/receipt', { method: 'POST', body: payload }),
  distribute: (payload) => request('/distribution', { method: 'POST', body: payload }),
  returnCylinder: (payload) => request('/returns', { method: 'POST', body: payload }),
  issues: () => request('/issues'),
  createIssue: (payload) => request('/issues', { method: 'POST', body: payload }),
  rfidHistory: () => request('/rfid-history'),
  dashboard: () => request('/dashboard'),
}

export default api
