import { degrees, lower, upper } from '../sky/bulletin'
import { TYPE_LABEL } from '../theme'
import { LEVEL_META } from '../vigilance'

// Calculs du bilan « Les 7 derniers jours » : prévisions de la veille comparées
// au temps observé. Chaque jour, tel que renvoyé par fetchWeek :
// { iso, forecast, observed, visits, vigilance }, où forecast et observed valent
// { type, min, max }, ou null quand la donnée manque.

const utc = (iso) => new Date(`${iso}T00:00:00Z`)
const format = (iso, options) =>
  new Intl.DateTimeFormat('fr-FR', { ...options, timeZone: 'UTC' }).format(utc(iso))

// Écart d'un jour : moyenne des écarts absolus sur la minimale et la maximale.
export function dayGap({ forecast, observed }) {
  return (Math.abs(forecast.min - observed.min) + Math.abs(forecast.max - observed.max)) / 2
}

export function isTypeMatch({ forecast, observed }) {
  return forecast.type === observed.type
}

export function summarize(days) {
  return {
    averageGap: days.reduce((sum, d) => sum + dayGap(d), 0) / days.length,
    matches: days.filter(isTypeMatch).length,
    total: days.length,
  }
}

// Échelle commune à tous les jours, avec 1° de marge.
export function tempScale(days) {
  const temps = days.flatMap(({ forecast: f, observed: o }) => [f.min, f.max, o.min, o.max])
  const min = Math.min(...temps) - 1
  const max = Math.max(...temps) + 1
  const ticks = []
  for (let v = Math.ceil(min / 5) * 5; v < max; v += 5) ticks.push(v)
  return { ticks, percent: (t) => ((t - min) / (max - min)) * 100 }
}

export function formatGap(gap) {
  return `${gap.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}°`
}

const weekdayName = (iso) => format(iso, { weekday: 'long', day: 'numeric' })

// « Lundi 14 », ou « Lun. 14 » sur téléphone.
export const dayLabel = (iso, weekday = 'long') => upper(format(iso, { weekday, day: 'numeric' }))

// « Averses », ou « Pluie continue au lieu d'averses » quand le temps a différé.
export function typeLabel({ forecast, observed }) {
  const seen = TYPE_LABEL[observed.type]
  if (forecast.type === observed.type) return seen
  const planned = lower(TYPE_LABEL[forecast.type])
  return `${seen} au lieu ${/^[aeo]/.test(planned) ? "d'" : 'de '}${planned}`
}

// « du 14 au 20 décembre », ou « du 28 décembre au 3 janvier » à cheval sur deux mois.
export function periodLabel(days) {
  const first = days[0].iso
  const last = days[days.length - 1].iso
  const sameMonth = first.slice(0, 7) === last.slice(0, 7)
  const start = format(first, sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'long' })
  return `du ${start} au ${format(last, { day: 'numeric', month: 'long' })}`
}

// « Plus gros écart » : le jour le moins juste, sur sa température la plus ratée.
export function highlightSentence(days) {
  const worst = days.reduce((a, b) => (dayGap(b) > dayGap(a) ? b : a))
  if (dayGap(worst) === 0) return 'Aucun, toutes vos températures étaient justes.'

  const { iso, forecast, observed } = worst
  const onMax = Math.abs(observed.max - forecast.max) >= Math.abs(observed.min - forecast.min)
  const key = onMax ? 'max' : 'min'
  return `${dayLabel(iso)}, ${onMax ? 'maximum' : 'minimum'} prévu à ${degrees(forecast[key])}, observé à ${degrees(observed[key])}.`
}

// « Lecteurs » : total des 7 jours et jour le plus lu.
export function readersSentence(days) {
  const total = days.reduce((sum, d) => sum + d.visits, 0)
  if (total === 0) return 'Aucune visite comptée.'
  const best = days.reduce((a, b) => (b.visits > a.visits ? b : a))
  const visits = `${total.toLocaleString('fr-FR')} visite${total > 1 ? 's' : ''}`
  const level = LEVEL_META[best.vigilance]
  const during = level ? ` pendant la vigilance ${level.label.toLowerCase()}` : ''
  if (best.visits === total) return `${visits}, ${weekdayName(best.iso)}${during}.`
  return `${visits}, dont ${best.visits.toLocaleString('fr-FR')} ${weekdayName(best.iso)}${during}.`
}
