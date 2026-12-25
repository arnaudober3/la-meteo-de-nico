import { WIND } from '../../sky/bulletin'

// Pictogrammes en trait de l'éditeur. Toujours décoratifs : le bouton porte le nom.

function Glyph({ size = 20, width = 2, className, children }) {
  return (
    <svg
      className={className} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

export const PlusGlyph = () => <Glyph><path d="M12 5v14M5 12h14" /></Glyph>
export const MinusGlyph = () => <Glyph><path d="M5 12h14" /></Glyph>
export const CloseGlyph = () => <Glyph><path d="M6 6l12 12M18 6L6 18" /></Glyph>
export const CheckGlyph = () => <Glyph width={2.4} className="adm-check"><path d="M5 12.5l4.5 4.5L19 7.5" /></Glyph>
export const NextGlyph = (props) => <Glyph {...props}><path d="M9 5l7 7-7 7" /></Glyph>
export const BackGlyph = () => <Glyph><path d="M15 5l-7 7 7 7" /></Glyph>
export const NoneGlyph = () => <Glyph><circle cx="12" cy="12" r="2.4" /></Glyph>
export const AlertGlyph = () => (
  <Glyph><path d="M12 7v6M12 16.6v.1" /><circle cx="12" cy="12" r="9" /></Glyph>
)

// Flèche vers où va le vent, comme sur la page publique.
export const WindArrow = ({ dir }) => (
  <svg
    aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none"
    stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
    style={{ transform: `rotate(${WIND[dir].angle}deg)` }}
  >
    <path d="M10 18V2M4 8l6-6 6 6" />
  </svg>
)
