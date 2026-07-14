// Shared vocabulary for the weather-warning (vigilance) feature.
// Ported from the Claude Design project (vig-core.jsx) — harmonised palette only.

export const VIG_LEVELS = ['none', 'jaune', 'orange', 'rouge']

export const LEVEL_META = {
  none:   { n: 0, label: 'Pas de vigilance', word: 'Rien à signaler' },
  jaune:  { n: 1, label: 'Jaune',  word: 'Soyez attentif' },
  orange: { n: 2, label: 'Orange', word: 'Soyez très vigilant' },
  rouge:  { n: 3, label: 'Rouge',  word: 'Vigilance absolue' },
}

// Muted palette that sits inside the warm paper space (hue stepped yellow→red).
// Colors are CSS-variable references so the banner re-themes with the page:
// the light oklch values live in :root and the dark ones in
// :root[data-theme="dark"] (src/index.css). Keeping raw oklch here would leave
// the vigilance banner bright pastel in dark mode.
export const VIG_PALETTE = {
  jaune:  { dot: 'var(--c-vig-jaune-dot)',  ink: 'var(--c-vig-jaune-ink)',  wash: 'var(--c-vig-jaune-wash)',  edge: 'var(--c-vig-jaune-edge)' },
  orange: { dot: 'var(--c-vig-orange-dot)', ink: 'var(--c-vig-orange-ink)', wash: 'var(--c-vig-orange-wash)', edge: 'var(--c-vig-orange-edge)' },
  rouge:  { dot: 'var(--c-vig-rouge-dot)',  ink: 'var(--c-vig-rouge-ink)',  wash: 'var(--c-vig-rouge-wash)',  edge: 'var(--c-vig-rouge-edge)' },
}

export function vig(level) {
  return VIG_PALETTE[level] ?? null
}

// Template for a fresh vigilance row (used by the admin editor, subtask 03).
export const EMPTY_VIG = { level: 'jaune', pheno: 'orages', start: '', end: '' }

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
