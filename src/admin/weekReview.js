// Calculs du bilan « La semaine dernière » : prévisions de la veille comparées
// au temps observé. Chaque jour : { iso, forecast, observed }, où forecast et
// observed valent { type, min, max }.

const DAY = 86_400_000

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

const sampleDay = (index, forecast, observed) => {
  const [type, min, max] = forecast
  const [obsType, obsMin, obsMax] = observed
  return {
    iso: new Date(utc('2026-12-14').getTime() + index * DAY).toISOString().slice(0, 10),
    forecast: { type, min, max },
    observed: { type: obsType, min: obsMin, max: obsMax },
  }
}

// Données d'exemple : l'API ne garde que le bulletin en cours, sans historique
// des prévisions, ni relevés observés, ni compteur de visites. `sample: true`
// affiche la mention « Données d'exemple » à l'écran.
export const SAMPLE_WEEK = {
  sample: true,
  days: [
    sampleDay(0, ['cloud', 1, 6], ['cloud', 0, 7]),
    sampleDay(1, ['partly', 2, 8], ['partly', 2, 9]),
    sampleDay(2, ['rain', 4, 9], ['downpour', 3, 7]),
    sampleDay(3, ['partly', 3, 7], ['fog', 1, 4]),
    sampleDay(4, ['snow', -1, 4], ['snow', -2, 4]),
    sampleDay(5, ['cloud', -2, 2], ['cloud', -3, 3]),
    sampleDay(6, ['sun', 0, 5], ['sun', 0, 7]),
  ],
  highlight: 'Le brouillard de jeudi a coûté 3° sur la maximale.',
  readers: '312 visites, dont 58 jeudi pendant la vigilance orange.',
}
