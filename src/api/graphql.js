// ============================================================
// Minimal GraphQL client for the Keystone backend.
// - Attaches the JWT bearer token (issued by the `login` mutation).
// - Throws a readable Error on GraphQL / network failures.
// ============================================================
// Default to a same-origin path that the Vite dev proxy forwards to Keystone
// (see vite.config.js). Avoids CORS + cross-origin port 404s entirely.
const GRAPHQL_URL = import.meta.env.VITE_GRAPHQL_URL || '/api/graphql'

export const TOKEN_KEY = 'cts_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export async function gql(query, variables = {}, attempt = 0) {
  let res
  try {
    res = await fetch(GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
    })
  } catch (e) {
    throw new Error(`Cannot reach the backend at ${GRAPHQL_URL}. Is Keystone running?`)
  }

  // 404/502/503 usually means the Keystone dev server is mid-restart
  // (it recompiles on every source change). Retry briefly before failing.
  if ([404, 502, 503].includes(res.status) && attempt < 3) {
    await sleep(1500)
    return gql(query, variables, attempt + 1)
  }

  let json
  try {
    json = await res.json()
  } catch {
    if (res.status === 404) {
      throw new Error('Backend is starting up (HTTP 404). Wait a few seconds and try again.')
    }
    throw new Error(`Backend returned a non-JSON response (HTTP ${res.status}).`)
  }

  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join('; '))
  }
  return json.data
}

export { GRAPHQL_URL }
