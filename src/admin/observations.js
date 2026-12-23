import { LATITUDE, LONGITUDE } from '../sun'

// Temps observé à Mulhouse, via Open-Meteo (sans clé, usage non commercial,
// attribution requise). Ce sont des analyses de modèle, pas une station.
// On interroge l'API forecast et non l'archive, publiée avec plusieurs jours de
// retard : le lundi, il faut déjà le dimanche.
// Appelée depuis le navigateur, pas depuis une Function : le quota est par IP, et
// celles de Cloudflare sont partagées (429 dès que d'autres l'ont épuisé).

// Mêmes bornes que les cellules Matin / Après-midi du site (06:00 — 19:00).
const DAY_START = 6
const DAY_END = 19
// En dessous, une ondée isolée ne définit pas le temps de la journée.
const MIN_WET_HOURS = 3

const DRY_TYPES = new Set(['sun', 'partly', 'cloud', 'fog'])

// Code météo WMO -> type du site.
export function typeFromCode(code) {
  if (code <= 1) return 'sun'
  if (code === 2) return 'partly'
  if (code === 3) return 'cloud'
  if (code === 45 || code === 48) return 'fog'
  if ([56, 57, 66, 67].includes(code)) return 'sleet'
  if (code >= 51 && code <= 55) return 'drizzle'
  if (code >= 61 && code <= 65) return 'downpour'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'
  if (code >= 80 && code <= 82) return 'rain'
  if (code >= 95) return 'storm'
  return 'cloud'
}

function mostFrequent(types) {
  const counts = new Map()
  for (const t of types) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])[0][0]
}

// Type d'une journée d'après ses codes horaires diurnes. Le code quotidien
// d'Open-Meteo retient l'heure la plus sévère, ce qui noircirait le bilan.
export function dominantType(codes) {
  const types = codes.filter((c) => c != null).map(typeFromCode)
  if (types.length === 0) return null
  if (types.includes('storm')) return 'storm'
  const wet = types.filter((t) => !DRY_TYPES.has(t))
  if (wet.length >= MIN_WET_HOURS) return mostFrequent(wet)
  const dry = types.filter((t) => DRY_TYPES.has(t))
  return mostFrequent(dry.length ? dry : wet)
}

// Réponse Open-Meteo -> Map(iso -> { type, min, max }), températures arrondies
// au degré comme les prévisions.
export function parseObservations({ daily, hourly }) {
  const observations = new Map()
  daily.time.forEach((iso, i) => {
    const min = daily.temperature_2m_min[i]
    const max = daily.temperature_2m_max[i]
    const type = dominantType(
      hourly.weather_code.filter((_, h) => {
        const hour = Number(hourly.time[h].slice(11, 13))
        return hourly.time[h].startsWith(iso) && hour >= DAY_START && hour < DAY_END
      }),
    )
    if (type == null || min == null || max == null) return
    observations.set(iso, { type, min: Math.round(min), max: Math.round(max) })
  })
  return observations
}

export async function fetchObservations(start, end) {
  const params = new URLSearchParams({
    latitude: LATITUDE,
    longitude: LONGITUDE,
    timezone: 'Europe/Paris',
    start_date: start,
    end_date: end,
    daily: 'temperature_2m_min,temperature_2m_max',
    hourly: 'weather_code',
  })
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`)
  return parseObservations(await res.json())
}
