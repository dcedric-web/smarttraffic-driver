const BASE = '/api/v1'

function getToken() { return localStorage.getItem('st_driver_token') }

async function req(method, path, body) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(err.detail || 'Request failed')
  }
  return res.json()
}

// Auth
export async function register(data) {
  const res = await fetch(`${BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, role: 'driver' }),
  })
  if (!res.ok) { const e = await res.json(); throw new Error(e.detail) }
  return res.json()
}

export async function login(email, password) {
  const body = new URLSearchParams({ username: email, password })
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
  if (!res.ok) throw new Error('Invalid email or password')
  const data = await res.json()
  localStorage.setItem('st_driver_token', data.access_token)
  return data
}

export function logout() { localStorage.removeItem('st_driver_token') }

// Live map
export const getLiveMap         = ()      => req('GET',  '/map/live')
export const getAnnouncements   = (zone)  => req('GET',  `/announcements${zone ? `?zone=${zone}` : ''}`)
export const getActiveIncidents = ()      => req('GET',  '/incidents/active')

// Sprint 5 — Server-side AI routing engine
export const calculateRoute  = (payload) => req('POST', '/routes/calculate', payload)
export const getRoadNetwork  = ()        => req('GET',  '/routes/roads/network')

// Community report
export const submitReport = (body) => req('POST', '/map/reports', body)
