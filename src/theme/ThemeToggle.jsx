import { useTheme } from './ThemeProvider'

// Per-mode presentation: accessible label + the icon drawn for that mode.
// `light` = sun, `dark` = moon, `auto` = split sun/moon glyph.
const MODE_META = {
  light: { label: 'Thème : clair', next: 'sombre' },
  dark:  { label: 'Thème : sombre', next: 'automatique' },
  auto:  { label: 'Thème : automatique', next: 'clair' },
}

function SunIcon() {
  return (
    <svg
      data-icon="sun"
      width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      data-icon="moon"
      width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}

function AutoIcon() {
  return (
    <svg
      data-icon="auto"
      width="18" height="18" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      {/* Filled right half = the "auto follows system" split glyph. */}
      <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" />
    </svg>
  )
}

const ICONS = { light: SunIcon, dark: MoonIcon, auto: AutoIcon }

/**
 * Single icon button that cycles the theme (light → dark → auto) on click.
 * Reads the live mode from useTheme(); its icon and aria-label always reflect
 * the current mode. Colors come from --c-* tokens so it themes with the page.
 * Reusable across surfaces (public header, 404, admin, login).
 */
export default function ThemeToggle() {
  const { mode, cycle } = useTheme()
  const meta = MODE_META[mode] ?? MODE_META.auto
  const Icon = ICONS[mode] ?? ICONS.auto

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={meta.label}
      title={meta.label}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 34,
        height: 34,
        padding: 0,
        borderRadius: 999,
        border: '1px solid var(--c-hairline)',
        background: 'var(--c-card)',
        color: 'var(--c-ink-soft)',
        cursor: 'pointer',
        lineHeight: 0,
        transition: 'color 0.2s ease, border-color 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = 'var(--c-ink)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = 'var(--c-ink-soft)'
      }}
    >
      <Icon />
    </button>
  )
}
