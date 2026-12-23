import { verifyJWT } from '../_shared/jwt.js'
import { addDays, parisToday } from '../_shared/dates.js'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

const TYPES = new Set(['sun', 'partly', 'cloud', 'rain', 'downpour', 'storm', 'drizzle', 'snow', 'sleet', 'fog', 'hail'])
const DAY_ABBRS = new Set(['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'])
const WIND_DIRS = new Set(['', 'N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'])
const VIG_ORDER = ['jaune', 'orange', 'rouge'] // du moins au plus sévère
const VIG_LEVELS = new Set(VIG_ORDER)
const PHENOS = new Set(['orages', 'vent', 'pluie', 'neige', 'canicule', 'froid'])

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS })
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: 'Database not configured' }, 500)

  const meta = await env.DB
    .prepare('SELECT city, region, advice, start_date, last_update FROM forecasts WHERE id = 1')
    .first()
  if (!meta) return json({ error: 'No forecast yet' }, 404)

  const { results: vigs } = await env.DB
    .prepare(
      'SELECT level, pheno, win_start, win_end FROM forecast_vigilances WHERE forecast_id = 1 ORDER BY position',
    )
    .all()

  const { results: days } = await env.DB
    .prepare(
      'SELECT position, day, date_num, cond, type, min, max, am, pm, wind, wind_dir, pop, reliability ' +
      'FROM forecast_days WHERE forecast_id = 1 ORDER BY position',
    )
    .all()

  return json({
    city: meta.city,
    region: meta.region,
    advice: meta.advice,
    startDate: meta.start_date,
    lastUpdate: meta.last_update,
    vigilances: (vigs ?? []).map((v) => ({
      level: v.level,
      pheno: v.pheno,
      start: v.win_start ?? '',
      end: v.win_end ?? '',
    })),
    days: (days ?? []).map((d) => ({
      id: `d${d.position}`,
      day: d.day,
      date: d.date_num,
      cond: d.cond,
      type: d.type,
      min: d.min,
      max: d.max,
      am: d.am,
      pm: d.pm,
      wind: d.wind,
      windDir: d.wind_dir ?? '',
      pop: d.pop,
      reliability: d.reliability,
    })),
  }, 200)
}

export async function onRequestPut({ request, env }) {
  if (!env.DB) return json({ error: 'Database not configured' }, 500)
  if (!env.JWT_SECRET) return json({ error: 'Server misconfiguration' }, 500)

  const auth = request.headers.get('Authorization') ?? ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  if (!token) return json({ error: 'Token manquant' }, 401)

  const payload = await verifyJWT(token, env.JWT_SECRET)
  if (!payload) return json({ error: 'Token invalide ou expiré' }, 401)

  let body
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid JSON' }, 400)
  }

  const err = validate(body)
  if (err) return json({ error: err }, 400)

  const lastUpdate = parisHHMM()
  const updatedAt = Math.floor(Date.now() / 1000)

  const vigilances = body.vigilances ?? []

  const statements = [
    env.DB.prepare(
      `INSERT INTO forecasts (id, city, region, advice, start_date, last_update, updated_at)
       VALUES (1, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         city        = excluded.city,
         region      = excluded.region,
         advice      = excluded.advice,
         start_date  = excluded.start_date,
         last_update = excluded.last_update,
         updated_at  = excluded.updated_at`,
    ).bind(body.city, body.region, body.advice ?? '', body.startDate, lastUpdate, updatedAt),
    env.DB.prepare('DELETE FROM forecast_vigilances WHERE forecast_id = 1'),
    ...vigilances.map((v, i) =>
      env.DB.prepare(
        `INSERT INTO forecast_vigilances (forecast_id, position, level, pheno, win_start, win_end)
         VALUES (1, ?, ?, ?, ?, ?)`,
      ).bind(i, v.level, v.pheno, v.start ?? '', v.end ?? ''),
    ),
    env.DB.prepare('DELETE FROM forecast_days WHERE forecast_id = 1'),
    ...body.days.map((d, i) =>
      env.DB.prepare(
        `INSERT INTO forecast_days
           (forecast_id, position, day, date_num, cond, type, min, max, am, pm, wind, wind_dir, pop, reliability)
         VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        i,
        d.day,
        d.date,
        d.cond ?? '',
        d.type,
        d.min ?? 0,
        d.max ?? 0,
        d.am,
        d.pm,
        d.wind ?? 0,
        d.windDir ?? '',
        d.pop ?? 0,
        d.reliability ?? null,
      ),
    ),
  ]

  await env.DB.batch(statements)

  // Hors du batch ci-dessus : le suivi ne doit jamais empêcher de publier.
  try {
    await env.DB.batch(archiveStatements(env.DB, body, parisToday()))
  } catch (err) {
    console.error('Archivage du suivi impossible', err)
  }

  return json({ lastUpdate }, 200)
}

// Jours à archiver : ceux après aujourd'hui, donc la dernière écriture d'un jour
// est bien la prévision affichée la veille. Les jours non remplis sont ignorés.
export function daysToArchive(body, today) {
  return body.days
    .map((d, i) => ({ ...d, iso: addDays(body.startDate, i) }))
    .filter((d) => d.cond && d.iso > today)
}

export function highestVigilance(vigilances) {
  const levels = (vigilances ?? []).map((v) => v.level)
  return VIG_ORDER.findLast((level) => levels.includes(level)) ?? ''
}

function archiveStatements(db, body, today) {
  return [
    ...daysToArchive(body, today).map((d) =>
      db.prepare(
        `INSERT INTO forecast_history (target_date, type, min, max) VALUES (?, ?, ?, ?)
         ON CONFLICT(target_date) DO UPDATE SET
           type = excluded.type,
           min  = excluded.min,
           max  = excluded.max`,
      ).bind(d.iso, d.type, d.min ?? 0, d.max ?? 0),
    ),
    db.prepare(
      `INSERT INTO daily_stats (day, vigilance) VALUES (?, ?)
       ON CONFLICT(day) DO UPDATE SET vigilance = excluded.vigilance`,
    ).bind(today, highestVigilance(body.vigilances)),
  ]
}

export function validate(body) {
  if (!body || typeof body !== 'object') return 'Body must be a JSON object'
  if (typeof body.city !== 'string' || !body.city.trim()) return 'city required'
  if (typeof body.region !== 'string' || !body.region.trim()) return 'region required'
  if (typeof body.startDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.startDate)) {
    return 'startDate must be YYYY-MM-DD'
  }
  if (body.advice != null && typeof body.advice !== 'string') return 'advice must be a string'
  if (body.vigilances != null) {
    if (!Array.isArray(body.vigilances)) return 'vigilances must be an array'
    for (let i = 0; i < body.vigilances.length; i++) {
      const v = body.vigilances[i]
      if (!v || typeof v !== 'object') return `vigilances[${i}] must be an object`
      if (!VIG_LEVELS.has(v.level)) return `vigilances[${i}].level invalid`
      if (!PHENOS.has(v.pheno)) return `vigilances[${i}].pheno invalid`
      if (v.start != null && typeof v.start !== 'string') return `vigilances[${i}].start must be a string`
      if (v.end != null && typeof v.end !== 'string') return `vigilances[${i}].end must be a string`
    }
  }
  if (!Array.isArray(body.days) || body.days.length !== 7) return 'days must be an array of 7'
  for (let i = 0; i < 7; i++) {
    const d = body.days[i]
    if (!d || typeof d !== 'object') return `days[${i}] must be an object`
    if (!DAY_ABBRS.has(d.day)) return `days[${i}].day invalid`
    if (!Number.isFinite(d.date)) return `days[${i}].date must be a number`
    if (!TYPES.has(d.type)) return `days[${i}].type invalid`
    if (!TYPES.has(d.am)) return `days[${i}].am invalid`
    if (!TYPES.has(d.pm)) return `days[${i}].pm invalid`
    if (d.cond != null && typeof d.cond !== 'string') return `days[${i}].cond must be a string`
    for (const k of ['min', 'max', 'wind', 'pop']) {
      if (d[k] != null && !Number.isFinite(d[k])) return `days[${i}].${k} must be a number`
    }
    if (d.windDir != null && !WIND_DIRS.has(d.windDir)) return `days[${i}].windDir invalid`
    if (d.reliability != null && !Number.isFinite(d.reliability)) {
      return `days[${i}].reliability must be a number or null`
    }
  }
  return null
}

function parisHHMM() {
  return new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date())
}

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}
