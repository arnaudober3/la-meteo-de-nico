import { useEffect, useRef, useState } from 'react'
import usePrinting from './usePrinting.js'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Animates an integer from 0 → `to` with an ease-out curve, appending
 * `suffix`. Owns its own RAF animation state so a parent re-render (e.g. App
 * setting `isAdmin` after mount) can never reset or blank the value: the
 * final text always equals `Math.round(to) + suffix`.
 *
 * `active` gates when the RAF starts (default true = on mount). Passing the
 * parent Reveal's `shown` flag makes the count-up fire when the block scrolls
 * into view instead of on mount, so below-the-fold numbers are still counting
 * up when the user reaches them. The RAF/value state lives here, so a parent
 * re-render can never reset it once started — once done, it stays at `final`.
 *
 * Under prefers-reduced-motion the final value is shown immediately with no
 * RAF loop.
 *
 * While the page is being printed (usePrinting), the final value is rendered
 * regardless of reveal/animation state, so a browser print (Cmd+P) of the live
 * SPA never captures a mid-count or held-at-0 value. This only affects what is
 * rendered — the RAF/on-screen state is untouched and resumes after printing.
 */
export default function CountUp({ to, suffix = '', dur = 1000, active = true, ...rest }) {
  const target = Number(to)
  const final = Number.isFinite(target) ? Math.round(target) : to
  const [value, setValue] = useState(() =>
    prefersReducedMotion() ? final : 0,
  )
  const rafRef = useRef(0)
  const doneRef = useRef(false)
  const printing = usePrinting()

  useEffect(() => {
    if (!Number.isFinite(target)) {
      setValue(final)
      return
    }
    if (prefersReducedMotion()) {
      setValue(final)
      return
    }
    // Wait for the reveal; hold at 0 until active. Never re-run once finished
    // (guards against a parent re-render restarting the animation).
    if (!active || doneRef.current) return

    const start = performance.now()
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(Math.round(target * eased))
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        doneRef.current = true
        setValue(final)
      }
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(rafRef.current)
  }, [target, final, dur, active])

  return (
    <span {...rest}>
      {printing ? final : value}
      {suffix}
    </span>
  )
}
