// Shared vocabulary for the weather-warning (vigilance) feature.

export const LEVEL_META = {
  none:   { n: 0, label: 'Pas de vigilance', word: 'Rien à signaler' },
  jaune:  { n: 1, label: 'Jaune',  word: 'Soyez attentif' },
  orange: { n: 2, label: 'Orange', word: 'Soyez très vigilant' },
  rouge:  { n: 3, label: 'Rouge',  word: 'Vigilance absolue' },
}

// Normalise a forecast to the canonical `vigilances` array (see DEV-39).
// - already an array -> keep it, dropping falsy entries and any level:'none';
// - legacy single `vigilance` object with level!=='none' -> wrap in an array;
// - otherwise -> empty array.
export function normalizeVigilances(forecast) {
  if (Array.isArray(forecast.vigilances)) {
    return forecast.vigilances.filter((v) => v && v.level !== 'none')
  }
  const v = forecast.vigilance
  if (v && v.level !== 'none') {
    return [{ level: v.level, pheno: v.pheno, start: v.start, end: v.end }]
  }
  return []
}

// Sort vigilances by severity, most severe first (rouge > orange > jaune).
// Stable at equal level: entries of the same level keep their insertion order.
// Non-mutating: returns a new array, leaves the input untouched.
export function sortVigilances(list) {
  return [...list].sort(
    (a, b) => (LEVEL_META[b.level]?.n ?? 0) - (LEVEL_META[a.level]?.n ?? 0),
  )
}

export const PHENO_KEYS = ['orages', 'vent', 'pluie', 'neige', 'canicule', 'froid']

export const PHENO_META = {
  orages:   { label: 'Orages',           short: 'ORAGES' },
  vent:     { label: 'Vent violent',     short: 'VENT' },
  pluie:    { label: 'Pluie-inondation', short: 'PLUIE' },
  neige:    { label: 'Neige-verglas',    short: 'NEIGE' },
  canicule: { label: 'Canicule',         short: 'CANICULE' },
  froid:    { label: 'Grand froid',      short: 'FROID' },
}
