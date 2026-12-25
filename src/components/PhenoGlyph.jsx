// Pictogrammes des phénomènes de vigilance, en trait.

const PATHS = {
  orages: <path d="M13 3L6 13.5h5L9.5 21 18 10h-5z" fill="currentColor" />,
  vent: <path d="M3 8.5h10.5a3 3 0 1 0-3-3.2M3 13.5h14a3 3 0 1 1-3 3.2M3 18.5h7.5" />,
  pluie: (
    <path d="M12 3s-5 5.6-5 8.8a5 5 0 0 0 10 0C17 8.6 12 3 12 3zM3 20.5c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1" />
  ),
  neige: <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />,
  canicule: (
    <>
      <circle cx="12" cy="12" r="4.2" fill="currentColor" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </>
  ),
  froid: <path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM17.5 6h3M17.5 10h3" />,
}

export default function PhenoGlyph({ k, size = 20 }) {
  return (
    <svg
      aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    >
      {PATHS[k]}
    </svg>
  )
}
