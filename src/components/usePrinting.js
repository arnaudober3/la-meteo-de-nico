import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'

/**
 * Detects whether the page is currently being printed.
 *
 * Returns `true` while a print (or print-preview) is active and `false`
 * otherwise. Backed by the `beforeprint` / `afterprint` window events, with an
 * initial `matchMedia('print').matches` check for the print-preview-on-load
 * case. All `window`/`matchMedia` access is guarded for the no-window case.
 *
 * Consumers use this to force final values into the print snapshot (see
 * CountUp) even for content that was never revealed on screen.
 */
const printMediaMatches = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('print').matches

export default function usePrinting() {
  const [printing, setPrinting] = useState(printMediaMatches)

  useEffect(() => {
    if (typeof window === 'undefined') return

    // Force a synchronous render before the browser paints the print snapshot;
    // a plain async setState may not flush in time (e.g. print 200ms after load
    // with an in-flight count-up). afterprint can restore state normally.
    const onBeforePrint = () => flushSync(() => setPrinting(true))
    const onAfterPrint = () => setPrinting(false)

    window.addEventListener('beforeprint', onBeforePrint)
    window.addEventListener('afterprint', onAfterPrint)

    return () => {
      window.removeEventListener('beforeprint', onBeforePrint)
      window.removeEventListener('afterprint', onAfterPrint)
    }
  }, [])

  return printing
}
