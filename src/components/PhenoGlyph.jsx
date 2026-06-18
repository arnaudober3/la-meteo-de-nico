// Monochrome stroke glyphs for vigilance phenomena, in the project's icon style.
// Ported from the Claude Design project (vig-core.jsx).

export default function PhenoGlyph({ k, size = 20, color = 'currentColor' }) {
  const sw = Math.max(1.4, size / 11)
  const common = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: color, strokeWidth: sw, strokeLinecap: 'round', strokeLinejoin: 'round',
    style: { display: 'inline-block', verticalAlign: 'middle' },
  }
  switch (k) {
    case 'orages':
      return <svg {...common}><path d="M13 2 L5.5 13 H11 L9 22 L18.5 9 H13 Z" fill={color} stroke="none" /></svg>
    case 'vent':
      return (
        <svg {...common}>
          <path d="M3 8.5 H13.5 a3 3 0 1 0 -3 -3.2" />
          <path d="M3 13.5 H17 a3 3 0 1 1 -3 3.2" />
          <path d="M3 18.5 H10.5" />
        </svg>
      )
    case 'pluie':
      return (
        <svg {...common}>
          <path d="M6 12 q-3.2 0 -3.2 -3.2 q0 -3 2.6 -3.3 q.7 -3.2 4.6 -3.2 q4 0 4.6 3.2 q3.2 0 3.2 3.3 q0 3.2 -3.2 3.2 Z" />
          <path d="M7.5 16 L6 20" /><path d="M12 16 L10.5 20" /><path d="M16.5 16 L15 20" />
        </svg>
      )
    case 'neige':
      return (
        <svg {...common}>
          <path d="M12 3 V21" /><path d="M4.2 7.5 L19.8 16.5" /><path d="M19.8 7.5 L4.2 16.5" />
        </svg>
      )
    case 'canicule':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4.4" fill={color} stroke="none" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d, i) => {
            const a = d * Math.PI / 180
            return <line key={i} x1={12 + Math.cos(a) * 7} y1={12 + Math.sin(a) * 7} x2={12 + Math.cos(a) * 9.4} y2={12 + Math.sin(a) * 9.4} />
          })}
        </svg>
      )
    case 'froid':
      return (
        <svg {...common}>
          <path d="M12 4 V14" /><circle cx="12" cy="17.5" r="3.4" fill={color} stroke="none" />
          <path d="M9.5 7 H14.5" /><path d="M9.5 10 H14.5" />
        </svg>
      )
    default:
      return <svg {...common}><circle cx="12" cy="12" r="5" /></svg>
  }
}
