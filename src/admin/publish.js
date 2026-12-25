import { SessionExpiredError, getToken, clearToken } from './auth'

export async function publishForecast(payload) {
  const token = getToken()
  if (!token) {
    throw new SessionExpiredError()
  }

  const res = await fetch('/api/forecast', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })

  if (res.status === 401) {
    clearToken()
    throw new SessionExpiredError()
  }

  if (!res.ok) {
    let message = 'Erreur de sauvegarde'
    try {
      const data = await res.json()
      if (data?.error) message = data.error
    } catch { /* ignore non-JSON bodies */ }
    throw new Error(message)
  }

  const data = await res.json()
  return { lastUpdate: data.lastUpdate }
}
