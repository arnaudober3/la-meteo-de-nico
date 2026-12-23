import { LEVEL_META } from '../vigilance'

// Calculs du bilan « La semaine dernière » : prévisions de la veille comparées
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

// Échelle commune à tous les jours, avec 1° de marge (comme RangeList).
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

// « Lun. »
export function weekdayLabel(iso) {
  const label = format(iso, { weekday: 'short' })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

// « Du 14 au 20 décembre », ou « Du 28 décembre au 3 janvier » à cheval sur deux mois.
export function periodLabel(days) {
  const first = days[0].iso
  const last = days[days.length - 1].iso
  const sameMonth = first.slice(0, 7) === last.slice(0, 7)
  const start = format(first, sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'long' })
  return `Du ${start} au ${format(last, { day: 'numeric', month: 'long' })}`
}

const weekdayName = (iso) => format(iso, { weekday: 'long' })

// Sujet de la phrase « À retenir » selon le temps observé.
const TYPE_SUBJECT = {
  sun:      'Le soleil',
  partly:   'Les éclaircies',
  cloud:    'Le ciel couvert',
  rain:     'Les averses',
  downpour: 'La pluie continue',
  drizzle:  'La bruine',
  storm:    "L'orage",
  snow:     'La neige',
  sleet:    'La neige fondue',
  fog:      'Le brouillard',
  hail:     'La grêle',
}

// « À retenir » : le jour au plus gros écart, sur sa température la plus ratée.
export function highlightSentence(days) {
  const worst = days.reduce((a, b) => (dayGap(b) > dayGap(a) ? b : a))
  if (dayGap(worst) === 0) return 'Températures justes toute la semaine.'

  const { iso, forecast, observed } = worst
  const minDiff = observed.min - forecast.min
  const maxDiff = observed.max - forecast.max
  const onMax = Math.abs(maxDiff) >= Math.abs(minDiff)
  const diff = onMax ? maxDiff : minDiff
  const temp = onMax ? 'la maximale' : 'la minimale'
  const degrees = `${Math.abs(diff)}°`

  if (isTypeMatch(worst)) {
    const name = weekdayName(iso)
    return `${name.charAt(0).toUpperCase()}${name.slice(1)}, ${temp} a fini ${degrees} ${diff > 0 ? 'au-dessus' : 'en dessous'} de votre prévision.`
  }
  const subject = TYPE_SUBJECT[observed.type]
  const verb = subject.startsWith('Les ') ? 'ont' : 'a'
  const effect = diff < 0 ? `coûté ${degrees} sur ${temp}` : `ajouté ${degrees} à ${temp}`
  return `${subject} de ${weekdayName(iso)} ${verb} ${effect}.`
}

// « Lecteurs » : total de la semaine et jour le plus lu.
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
