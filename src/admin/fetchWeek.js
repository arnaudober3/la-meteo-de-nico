import { getToken, clearToken } from './auth'
import { fetchObservations } from './observations'

// { days, observationsFailed } : sans observations, les visites restent lisibles.
export async function fetchWeek() {
  const res = await fetch('/api/week', {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
  if (res.status === 401) {
    clearToken()
    throw new Error('Session expirée')
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const { days } = await res.json()

  let observations = new Map()
  let observationsFailed = false
  // Sans prévision archivée, il n'y a rien à comparer : pas d'appel externe.
  if (days.some((d) => d.forecast)) {
    try {
      observations = await fetchObservations(days[0].iso, days[days.length - 1].iso)
    } catch {
      observationsFailed = true
    }
  }
  return {
    days: days.map((d) => ({ ...d, observed: observations.get(d.iso) ?? null })),
    observationsFailed,
  }
}
