export const T = {
  bg: '#f4efe4',
  bgDeep: '#ebe5d6',
  card: '#fbf8f0',
  cardAlt: '#f7f2e7',
  ink: '#1f1a13',
  inkSoft: 'rgba(31,26,19,.62)',
  inkFaint: 'rgba(31,26,19,.38)',
  line: 'rgba(31,26,19,.14)',
  lineStrong: 'rgba(31,26,19,.28)',
  accent: '#c34a2a',
  cool: '#4b6d9c',
  inputBg: '#ffffff',
  serif: "'Instrument Serif', 'Iowan Old Style', Georgia, serif",
  mono: "'JetBrains Mono', ui-monospace, monospace",
  sans: "system-ui, -apple-system, 'Segoe UI', sans-serif",
}

export const themeStyle = {
  '--ad-bg': T.bg,
  '--ad-bg-deep': T.bgDeep,
  '--ad-card': T.card,
  '--ad-card-alt': T.cardAlt,
  '--ad-ink': T.ink,
  '--ad-ink-soft': T.inkSoft,
  '--ad-ink-faint': T.inkFaint,
  '--ad-line': T.line,
  '--ad-line-strong': T.lineStrong,
  '--ad-accent': T.accent,
  '--ad-input-bg': T.inputBg,
  background: T.bg,
  color: T.ink,
  fontFamily: T.sans,
}

export const TYPES = ['sun', 'partly', 'cloud', 'rain', 'drizzle', 'storm', 'snow', 'sleet', 'fog', 'hail']
export const TYPE_LABEL = {
  sun:     'Ensoleillé',
  partly:  'Peu nuageux',
  cloud:   'Couvert',
  rain:    'Averses',
  drizzle: 'Bruine',
  storm:   'Orageux',
  snow:    'Neige',
  sleet:   'Neige fondue',
  fog:     'Brouillard',
  hail:    'Grêle',
}
