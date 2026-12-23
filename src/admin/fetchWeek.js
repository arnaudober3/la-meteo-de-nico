import { getToken, clearToken } from './auth'

export async function fetchWeek() {
  const res = await fetch('/api/week', {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
  if (res.status === 401) {
    clearToken()
    throw new Error('Session expirée')
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}
