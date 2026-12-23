import { verifyJWT } from '../_shared/jwt.js'
import { lastWeek, parisToday } from '../_shared/dates.js'
import { fetchObservations } from '../_shared/observations.js'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS })
}

export async function onRequestGet({ request, env }) {
  if (!env.DB) return json({ error: 'Database not configured' }, 500)
  if (!env.JWT_SECRET) return json({ error: 'Server misconfiguration' }, 500)

  const auth = request.headers.get('Authorization') ?? ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  if (!token) return json({ error: 'Token manquant' }, 401)

  const payload = await verifyJWT(token, env.JWT_SECRET)
  if (!payload) return json({ error: 'Token invalide ou expiré' }, 401)

  const week = lastWeek(parisToday())
  const start = week[0]
  const end = week[6]

  const { results: forecasts } = await env.DB
    .prepare('SELECT target_date, type, min, max FROM forecast_history WHERE target_date BETWEEN ? AND ?')
    .bind(start, end)
    .all()
  const { results: stats } = await env.DB
    .prepare('SELECT day, visits, vigilance FROM daily_stats WHERE day BETWEEN ? AND ?')
    .bind(start, end)
    .all()

  let observations = new Map()
  // Sans prévision archivée, il n'y a rien à comparer : pas d'appel externe.
  if (forecasts.length > 0) {
    try {
      observations = await fetchObservations(start, end)
    } catch (err) {
      console.error('Observations indisponibles', err)
      return json({ error: 'Observations indisponibles' }, 502)
    }
  }

  return json({
    days: week.map((iso) => {
      const f = forecasts.find((row) => row.target_date === iso)
      const s = stats.find((row) => row.day === iso)
      return {
        iso,
        forecast: f ? { type: f.type, min: f.min, max: f.max } : null,
        observed: observations.get(iso) ?? null,
        visits: s?.visits ?? 0,
        vigilance: s?.vigilance ?? '',
      }
    }),
  }, 200)
}

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}
