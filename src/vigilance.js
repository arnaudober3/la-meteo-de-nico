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
export const VIG_PALETTE = {
  jaune:  { dot: 'oklch(0.80 0.10 84)',  ink: 'oklch(0.47 0.075 72)', wash: 'oklch(0.935 0.045 88)', edge: 'oklch(0.83 0.085 84)' },
  orange: { dot: 'oklch(0.69 0.125 52)', ink: 'oklch(0.45 0.105 46)', wash: 'oklch(0.915 0.06 62)',  edge: 'oklch(0.74 0.11 52)' },
  rouge:  { dot: 'oklch(0.56 0.145 30)', ink: 'oklch(0.43 0.13 30)',  wash: 'oklch(0.895 0.065 38)', edge: 'oklch(0.63 0.14 30)' },
}

export function vig(level) {
  return VIG_PALETTE[level] ?? null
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
