// Petits pictogrammes en trait, taille et couleur données par sky.css.

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round' }

export const DropGlyph = () => (
  <svg className="sky-glyph-drop" aria-hidden="true" viewBox="0 0 16 20">
    <path d="M8 0C8 0 0 9 0 13a8 7 0 0 0 16 0C16 9 8 0 8 0Z" fill="currentColor" />
  </svg>
)

export const SnowGlyph = () => (
  <svg className="sky-glyph-snow" aria-hidden="true" viewBox="0 0 20 20" {...line}>
    <path d="M1.5 10h17M5.7 2.6l8.6 14.8M14.3 2.6L5.7 17.4" />
  </svg>
)

export const SunriseGlyph = () => (
  <svg className="sky-glyph" aria-hidden="true" viewBox="0 0 20 20" {...line}>
    <path d="M1.5 17h17M5 13a5 5 0 0 1 10 0M10 2v3M2.6 6l2 1.8M17.4 6l-2 1.8" />
  </svg>
)

export const UnsureGlyph = () => (
  <svg className="sky-glyph" aria-hidden="true" viewBox="0 0 20 20" {...line}>
    <path d="M6 7a4 4 0 1 1 5.6 3.7c-1 .5-1.6 1.1-1.6 2.3M10 17.2v.1" />
  </svg>
)

// Flèche vers où va le vent, ou volutes quand la direction n'est pas connue.
export const WindGlyph = ({ angle }) =>
  angle == null ? (
    <svg className="sky-glyph" aria-hidden="true" viewBox="0 0 20 20" {...line}>
      <path d="M1.5 7h9.5a2.6 2.6 0 1 0-2.5-3.3M1.5 11h14a2.7 2.7 0 1 1-2.6 3.5M1.5 15h6.5" />
    </svg>
  ) : (
    <svg
      className="sky-glyph" aria-hidden="true" viewBox="0 0 20 20" {...line}
      strokeWidth={2.4} strokeLinejoin="round" style={{ transform: `rotate(${angle}deg)` }}
    >
      <path d="M10 18V2M4 8l6-6 6 6" />
    </svg>
  )

export const ThenGlyph = () => (
  <svg className="sky-then" aria-hidden="true" width="8" height="12" viewBox="0 0 8 12" {...line} strokeWidth={2} strokeLinejoin="round">
    <path d="M2 2l4 4-4 4" />
  </svg>
)
