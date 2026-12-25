import { useSyncExternalStore } from 'react'

// Même seuil que styles.css, et que la page publique.
const WIDE = '(min-width: 1024px)'

function subscribe(onChange) {
  const query = window.matchMedia(WIDE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** Vrai quand la semaine tient en tableau. */
export function useWide() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches)
}
