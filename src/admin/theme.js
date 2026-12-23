// Color keys are var(--adm-*) references so they resolve from the tokens
// defined in styles.css (:root light / :root[data-theme="dark"] dark) — this
// is what makes the admin themable. Font keys stay literal, theme-independent
// strings. The ~15 consumers reading T.card etc. inline are unchanged.
export const T = {
  bg: 'var(--adm-bg)',
  bgDeep: 'var(--adm-bg-deep)',
  card: 'var(--adm-card)',
  cardAlt: 'var(--adm-card-alt)',
  ink: 'var(--adm-ink)',
  inkSoft: 'var(--adm-ink-soft)',
  inkFaint: 'var(--adm-ink-faint)',
  line: 'var(--adm-line)',
  lineStrong: 'var(--adm-line-strong)',
  accent: 'var(--adm-accent)',
  cool: 'var(--adm-cool)',
  inputBg: 'var(--adm-input-bg)',
  serif: "'Newsreader', Georgia, serif",
  mono: "'IBM Plex Mono', ui-monospace, monospace",
  sans: "system-ui, -apple-system, 'Segoe UI', sans-serif",
}

// The --adm-* tokens now live in styles.css; themeStyle only paints the admin
// root from them and sets the base font.
export const themeStyle = {
  background: 'var(--adm-bg)',
  color: 'var(--adm-ink)',
  fontFamily: T.sans,
}

export const TYPES = ['sun', 'partly', 'cloud', 'rain', 'downpour', 'drizzle', 'storm', 'snow', 'sleet', 'fog', 'hail']
export const TYPE_LABEL = {
  sun:      'Ensoleillé',
  partly:   'Peu nuageux',
  cloud:    'Couvert',
  rain:     'Averses',
  downpour: 'Pluie continue',
  drizzle:  'Bruine',
  storm:    'Orageux',
  snow:     'Neige',
  sleet:    'Neige fondue',
  fog:      'Brouillard',
  hail:     'Grêle',
}

export const FR_MONTHS = ['jan', 'fév', 'mar', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc']
