import {
  MIN_POP, MIN_WIND, MIN_WIND_ROW, WET, addDays, degrees, format, isUnsure, precipWord, upper,
} from '../sky/bulletin'
import { TYPE_LABEL } from '../theme'
import { normalizeVigilances } from '../vigilance'

// Règles de l'éditeur : ouvrir un bulletin, le vérifier, le préparer à l'envoi.
// Sans React, pour rester testable.
//
// Dans l'éditeur, une donnée pas encore saisie vaut null. L'API, elle, attend des
// valeurs partout et reconnaît un jour non rempli à sa condition vide.

const DAY_ABBR = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM']
const EMPTY_DAY = {
  cond: '', type: null, am: null, pm: null, min: null, max: null,
  pop: null, wind: null, windDir: '', reliability: null,
}
export const EMPTY_VIGILANCE = { level: '', pheno: '', start: '', end: '' }

// Du moins au plus marquant : le temps de la journée est le plus marquant des deux.
const SEVERITY = ['sun', 'partly', 'cloud', 'fog', 'drizzle', 'rain', 'downpour', 'sleet', 'snow', 'hail', 'storm']

export const LIMITS = {
  min:  { from: -30, to: 45, step: 1, unit: '°' },
  max:  { from: -30, to: 45, step: 1, unit: '°' },
  pop:  { from: 0, to: 100, step: 10, unit: '%' },
  wind: { from: 0, to: 200, step: 5, unit: 'km/h' },
}

// Sous le seuil de 60 %, le site affiche « à confirmer ».
const UNSURE_RELIABILITY = 50

export function todayISO() {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(new Date())
}

// ── Ouvrir ──

const dateDays = (days, startDate) =>
  days.map((d, i) => {
    const iso = addDays(startDate, i)
    return { ...d, id: `d${i}`, day: DAY_ABBR[new Date(`${iso}T12:00:00Z`).getUTCDay()], date: Number(iso.slice(8)) }
  })

const emptyDays = (n) => Array.from({ length: n }, () => ({ ...EMPTY_DAY }))

/**
 * Réponse de /api/forecast (ou null : rien n'a jamais été publié) -> éditeur.
 * `origin` : 'new', 'stale' (publié un jour précédent) ou 'published'.
 * Un bulletin d'un jour précédent avance jusqu'à aujourd'hui. Ses vigilances ne
 * valaient que pour son jour ; sa note est proposée, à garder ou à effacer.
 */
export function openBulletin(data, today) {
  if (!data) {
    return {
      origin: 'new',
      previousDate: null,
      oldNote: false,
      erasedNote: '',
      state: {
        city: 'Mulhouse',
        region: 'Haut-Rhin',
        advice: '',
        vigilances: [],
        startDate: today,
        lastUpdate: '',
        days: dateDays(emptyDays(7), today),
      },
    }
  }
  const { vigilance: _legacy, ...rest } = data
  const age = Math.max(0, Math.round((Date.parse(today) - Date.parse(data.startDate)) / 86_400_000))
  const startDate = age > 0 ? today : data.startDate
  const kept = data.days.slice(age).map((d) => (d.cond ? d : { ...EMPTY_DAY }))
  const advice = data.advice ?? ''
  return {
    origin: age > 0 ? 'stale' : 'published',
    previousDate: age > 0 ? data.startDate : null,
    oldNote: age > 0 && advice.trim() !== '',
    erasedNote: '',
    state: {
      ...rest,
      advice,
      startDate,
      vigilances: age > 0 ? [] : normalizeVigilances(data),
      days: dateDays([...kept, ...emptyDays(7 - kept.length)], startDate),
    },
  }
}

// Éditeur -> corps du PUT /api/forecast.
export function toPayload(state) {
  return {
    ...state,
    days: state.days.map((d) => {
      if (!isFilled(d)) {
        return { ...d, ...EMPTY_DAY, type: 'sun', am: 'sun', pm: 'sun', min: 0, max: 0, pop: 0, wind: 0 }
      }
      return { ...d, cond: d.cond.trim() || TYPE_LABEL[d.type], pop: d.pop ?? 0, wind: d.wind ?? 0 }
    }),
  }
}

// ── Modifier un jour ──

export const isFilled = (d) => Boolean(d.am && d.pm)
export const isComplete = (d) => isFilled(d) && d.min != null && d.max != null

const mostSevere = (a, b) => (SEVERITY.indexOf(a) > SEVERITY.indexOf(b) ? a : b)

// Le premier temps choisi vaut pour toute la journée. Le titre suit le temps.
export function withWeather(day, part, type) {
  const next = isFilled(day) ? { am: day.am, pm: day.pm, [part]: type } : { am: type, pm: type }
  const dayType = mostSevere(next.am, next.pm)
  return { ...next, type: dayType, cond: TYPE_LABEL[dayType] }
}

// Un cran de plus ou de moins. Une température vide part de l'autre.
export function stepValue(day, key, direction) {
  const { from, to, step } = LIMITS[key]
  if (day[key] == null) {
    const other = { min: day.max, max: day.min }[key]
    return Math.min(to, Math.max(from, other ?? 0))
  }
  return Math.min(to, Math.max(from, day[key] + direction * step))
}

export function parseNumber(text) {
  const n = parseInt(text.replace(/−/g, '-').replace(/[^\d-]/g, ''), 10)
  return Number.isNaN(n) ? null : n
}

export const formatNumber = (n) => (n == null ? '' : String(n).replace('-', '−'))

export const withUnsure = (unsure) => ({ reliability: unsure ? UNSURE_RELIABILITY : null })

// « 8 », « 830 », « 16h30 » -> « 08:00 », « 08:30 », « 16:30 ».
export function normalizeTime(text) {
  const m = text.replace(/\D/g, '').match(/^(\d{1,2}?)(\d{2})?$/)
  if (!m || Number(m[1]) > 23 || Number(m[2] ?? 0) > 59) return text.trim()
  return `${m[1].padStart(2, '0')}:${m[2] ?? '00'}`
}

// ── Afficher ──

export const precipLabel = (d) => `Risque de ${precipWord(isFilled(d) ? d.type : null)}`

// Trop faible pour paraître sur le site. Aujourd'hui et demain peuvent être mis en
// avant, où le vent s'affiche plus tôt que dans la liste.
export function isHidden(day, index, key) {
  if (key === 'pop') return (day.pop ?? 0) < MIN_POP
  if (key === 'wind') return (day.wind ?? 0) < (index > 1 ? MIN_WIND_ROW : MIN_WIND)
  return false
}

export const longDate = (iso) => format(iso, { weekday: 'long', day: 'numeric' })

export function dayName(state, index) {
  if (index === 0) return "Aujourd'hui"
  return index === 1 ? 'Demain' : upper(longDate(addDays(state.startDate, index)))
}

export const pageTitle = (state) =>
  upper(format(state.startDate, { weekday: 'long', day: 'numeric', month: 'long' }))

const isYesterday = ({ previousDate, state }) => addDays(previousDate, 1) === state.startDate

export const oldNoteTitle = (editor) => (isYesterday(editor) ? "Note d'hier" : 'Note précédente')

export function daySummary(day) {
  if (dayError(day)) return { text: 'À corriger', tone: 'error' }
  if (!isComplete(day)) return { text: 'À remplir', tone: null }
  return { text: `${day.cond.trim() || TYPE_LABEL[day.type]}${isUnsure(day) ? ', à confirmer' : ''}`, tone: null }
}

// ── Vérifier ──

const outOfRange = (d, key) => d[key] != null && (d[key] < LIMITS[key].from || d[key] > LIMITS[key].to)
const isReversed = (d) => d.min != null && d.max != null && d.min > d.max
// Un temps humide sans risque de pluie se contredit sur le site.
const lacksPop = (d) => isComplete(d) && (WET.has(d.am) || WET.has(d.pm)) && !d.pop

export function isInvalid(day, key) {
  return (
    outOfRange(day, key) ||
    ((key === 'min' || key === 'max') && isReversed(day)) ||
    (key === 'pop' && lacksPop(day))
  )
}

export function dayError(d) {
  const key = Object.keys(LIMITS).find((k) => outOfRange(d, k))
  if (key) {
    const { unit } = LIMITS[key]
    return `${unit === '°' ? degrees(d[key]) : `${formatNumber(d[key])} ${unit}`} est impossible.`
  }
  if (isReversed(d)) return 'le minimum dépasse le maximum.'
  const started = isFilled(d) || d.min != null || d.max != null
  if (started && !isComplete(d)) return `il manque ${isFilled(d) ? 'une température' : 'le temps'}.`
  return lacksPop(d) ? `il manque le risque de ${precipWord(d.type)}.` : ''
}

export const isTimeInvalid = (time) => Boolean(time) && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)

export function vigilanceError(v) {
  if (!v.level && !v.pheno) return 'choisissez un niveau et un phénomène.'
  if (!v.level) return 'choisissez un niveau.'
  if (!v.pheno) return 'choisissez un phénomène.'
  return isTimeInvalid(v.start) || isTimeInvalid(v.end) ? "l'heure est impossible." : ''
}

export function bulletinError(state) {
  for (const [i, day] of state.days.entries()) {
    const error = dayError(day)
    if (error) return `${dayName(state, i)} : ${error}`
  }
  const error = state.vigilances.map(vigilanceError).find(Boolean)
  return error ? `Vigilance : ${error}` : ''
}

function staleText(editor) {
  if (isYesterday(editor)) return "Le site affiche encore le bulletin d'hier"
  return `Le site affiche encore le bulletin du ${format(editor.previousDate, { day: 'numeric', month: 'long' })}`
}

/** Ce que dit la barre de publication, et si l'on peut publier. */
export function publishStatus(editor, publishing) {
  const { state, origin } = editor
  if (publishing === 'sending') return { text: 'Publication en cours…', blocked: true }
  const error = bulletinError(state)
  if (error) return { text: error, tone: 'error', blocked: true }
  if (!isComplete(state.days[0])) return { text: "Remplissez d'abord aujourd'hui", blocked: true }
  if (origin === 'published') {
    return { text: `Publié aujourd'hui à ${state.lastUpdate}`, tone: 'success', blocked: true }
  }
  if (publishing !== 'idle') return { text: 'Changements non publiés', blocked: false }
  if (origin === 'new') return { text: 'Premier bulletin, à publier', blocked: false }
  if (origin === 'stale') return { text: staleText(editor), blocked: false }
  return { text: 'Changements non publiés', blocked: false }
}
