import { LEVEL_META, PHENO_META, sortVigilances } from '../vigilance'
import { TYPE_LABEL } from '../theme'

// Logique d'affichage du bulletin public : quel jour mettre en avant, comment
// l'écrire, et quelles vigilances sont encore d'actualité. Sans React, pour
// rester testable.

const EVENING_HOUR = 19 // à partir de 19 h, la page parle de demain
export const MIN_POP = 20 // en dessous, le risque de pluie n'est pas affiché
export const MIN_WIND = 20 // vent affiché pour le jour mis en avant
export const MIN_WIND_ROW = 30 // vent affiché dans la liste des jours suivants
const MIN_RELIABILITY = 60 // en dessous, la prévision est « à confirmer »

export const WET = new Set(['rain', 'downpour', 'drizzle', 'storm', 'snow', 'sleet', 'hail'])

// Pour chaque direction : comment l'écrire, l'angle de la flèche (vers où va le
// vent) et sa composante horizontale pour l'animation.
export const WIND = {
  N:  { from: 'du nord',        angle: 180, dx: 0 },
  NE: { from: 'de nord\u2011est',   angle: 225, dx: -0.71 },
  E:  { from: "d'est",          angle: 270, dx: -1 },
  SE: { from: 'de sud\u2011est',    angle: 315, dx: -0.71 },
  S:  { from: 'du sud',         angle: 0,   dx: 0 },
  SO: { from: 'de sud\u2011ouest',  angle: 45,  dx: 0.71 },
  O:  { from: "d'ouest",        angle: 90,  dx: 1 },
  NO: { from: 'de nord\u2011ouest', angle: 135, dx: 0.71 },
}

export const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1)
export const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1)

// ── Dates ──

export function addDays(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000)
}

export const format = (iso, options) =>
  new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`))

export function parisNow(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Europe/Paris',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(date).map((p) => [p.type, p.value]),
  )
  return { iso: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` }
}

export const isEvening = (now) => Number(now.time.slice(0, 2)) >= EVENING_HOUR

// ── Textes ──

export const degrees = (t) => `${Math.round(t)}°`.replace('-', '−')

// Un orage se dit « orages » dans une phrase, les autres temps gardent leur nom.
export const typeWord = (type) => (type === 'storm' ? 'orages' : lower(TYPE_LABEL[type]))

// Ce qui tombe, selon le temps : « risque de neige ».
export const precipWord = (type) =>
  ({ snow: 'neige', sleet: 'pluie ou neige', hail: 'grêle' })[type] ?? 'pluie'

function popInfo(day) {
  if (!(day.pop >= MIN_POP)) return null
  const what = precipWord(day.type)
  return { value: `${day.pop} %`, label: `Risque de ${what}`, text: `${day.pop} % de risque de ${what}`, snow: day.type === 'snow' }
}

function windInfo(day) {
  if (!(day.wind >= MIN_WIND)) return null
  const dir = WIND[day.windDir]
  return {
    text: dir ? `Vent ${dir.from}, ${day.wind} km/h` : `Vent à ${day.wind} km/h`,
    angle: dir?.angle ?? null,
  }
}

export const isUnsure = (day) => day.reliability != null && day.reliability < MIN_RELIABILITY

// « 16 h », « 20 % » : le nombre et son unité ne se séparent pas en fin de ligne.
const keepUnits = (text) => text.replace(/(\d) (?=(?:h|km|cm|mm)(?![\p{L}\d])|%)/gu, '$1\u00a0')

// Partie de la journée où tombe « HH:MM », pour signer la note le soir.
function momentOf(time) {
  const hour = Number(time?.slice(0, 2))
  if (!time || Number.isNaN(hour)) return null
  if (hour < 12) return 'ce matin'
  return hour < 18 ? 'cet après-midi' : 'ce soir'
}

// ── Vigilances ──

// Heures des vigilances encore d'actualité. Sans heure de début, la fin se
// compare à l'heure de publication : « jusqu'à 06:00 » publié à 07:42 vise demain.
function vigilanceWindow(v, now, publishedAt) {
  const overnight = v.end && v.end <= (v.start || publishedAt || '')
  if (v.end && !overnight && now.time >= v.end) return null // terminée
  const started = !v.start || now.time >= v.start
  if (v.start && v.end) return started ? `jusqu'à ${v.end}` : `${v.start} → ${v.end}`
  if (v.end) return `jusqu'à ${v.end}`
  return v.start ? `à partir de ${v.start}` : ''
}

export function activeVigilances(vigilances, now, publishedAt) {
  return sortVigilances(vigilances)
    .map((v) => ({
      level: v.level,
      levelLabel: LEVEL_META[v.level]?.label,
      pheno: lower(PHENO_META[v.pheno]?.label ?? ''),
      window: vigilanceWindow(v, now, publishedAt),
    }))
    .filter((v) => v.levelLabel && v.window !== null)
}

// ── Bulletin ──

const TEMP_STOPS = [
  [-5, [47, 111, 208]],
  [5, [62, 155, 196]],
  [14, [79, 169, 138]],
  [22, [224, 162, 31]],
  [32, [217, 72, 43]],
]

export function rowColor(t) {
  const next = TEMP_STOPS.findIndex(([stop]) => t <= stop)
  if (next === 0) return `rgb(${TEMP_STOPS[0][1].join(' ')})`
  if (next === -1) return `rgb(${TEMP_STOPS.at(-1)[1].join(' ')})`
  const [t0, a] = TEMP_STOPS[next - 1]
  const [t1, b] = TEMP_STOPS[next]
  const k = (t - t0) / (t1 - t0)
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(' ')})`
}

function buildRows(days, startIso, todayIso) {
  const filled = days.filter((d) => d.cond)
  const lo = Math.min(...filled.map((d) => d.min))
  const span = Math.max(...filled.map((d) => d.max)) - lo || 1
  return days.map((d, i) => {
    const iso = addDays(startIso, i)
    const row = {
      iso,
      name: iso === addDays(todayIso, 1) ? 'Demain' : upper(format(iso, { weekday: 'long', day: 'numeric' })),
    }
    if (!d.cond) return { ...row, empty: true }
    return {
      ...row,
      cond: d.cond,
      type: d.type,
      am: d.am,
      pm: d.pm,
      pop: popInfo(d),
      notes: [d.wind >= MIN_WIND_ROW && `Vent ${d.wind} km/h`, isUnsure(d) && 'À confirmer'].filter(Boolean),
      min: degrees(d.min),
      max: degrees(d.max),
      bar: {
        left: `${((d.min - lo) / span) * 100}%`,
        width: `${((d.max - d.min) / span) * 100}%`,
        background: `linear-gradient(90deg, ${rowColor(d.min)}, ${rowColor((d.min + d.max) / 2)}, ${rowColor(d.max)})`,
      },
    }
  })
}

function buildHero(day, iso, isTomorrow) {
  const when = `${isTomorrow ? 'Demain' : "Aujourd'hui"}, ${format(iso, { weekday: 'long', day: 'numeric', month: 'long' })}`
  // Jour pas encore rempli par Nicolas : un ciel couvert, sans données.
  if (!day.cond) return { iso, when, empty: true, am: 'cloud', pm: 'cloud', dx: 0, windSpeed: 10, popValue: 0, tall: false }
  return {
    iso,
    when,
    cond: day.cond,
    am: day.am,
    pm: day.pm,
    split: day.am === day.pm ? null : `${upper(typeWord(day.am))} le matin, ${typeWord(day.pm)}`,
    min: degrees(day.min),
    max: degrees(day.max),
    pop: popInfo(day),
    wind: windInfo(day),
    unsure: isUnsure(day),
    // Réglages du ciel animé. `tall` : la bande du bas doit laisser tomber la pluie.
    dx: WIND[day.windDir]?.dx ?? 0,
    windSpeed: day.wind ?? 0,
    popValue: day.pop ?? 0,
    tall: WET.has(day.pm) || (day.am === 'fog' && day.pm === 'fog'),
  }
}

/**
 * Traduit la réponse de /api/forecast en ce que la page affiche à l'instant
 * `now` ({ iso, time }, heure de Paris). Renvoie null si aucun jour du bulletin
 * n'est valable.
 */
export function readBulletin(forecast, now) {
  if (!forecast?.startDate) return null
  const days = forecast.days ?? []
  const age = daysBetween(forecast.startDate, now.iso)
  const evening = isEvening(now)
  // Le soir, demain passe devant ; à défaut de prévision pour demain, on garde aujourd'hui.
  const showTomorrow = evening && Boolean(days[age + 1]?.cond || (!days[age] && days[age + 1]))
  const index = showTomorrow ? age + 1 : age
  const day = days[index]
  if (!day) return null

  const iso = addDays(forecast.startDate, index)
  const stale = age > 0
  const weekday = format(forecast.startDate, { weekday: 'long' })
  const moment = evening && age === 0 ? momentOf(forecast.lastUpdate) : null
  return {
    hero: buildHero(day, iso, showTomorrow),
    rows: buildRows(days.slice(index + 1), addDays(iso, 1), now.iso),
    published: `Publié ${age === 1 ? 'hier ' : stale ? `${weekday} ` : ''}à ${forecast.lastUpdate}`,
    stale: stale ? (age === 1 ? "d'hier" : `de ${weekday}`) : null,
    // La note et les vigilances valent pour le jour de publication.
    advice: stale ? '' : keepUnits((forecast.advice ?? '').trim()),
    signature: moment ? `Nicolas, ${moment}` : 'Nicolas',
  }
}
