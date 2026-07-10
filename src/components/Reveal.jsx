import { useEffect, useRef, useState } from 'react'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Presentational scroll-reveal wrapper. Renders `as` (default <div>) with the
 * `reveal` class and toggles `in` when it scrolls into view. Optional `delay`
 * index maps to the staggered `d1..d4` classes (or an inline transition-delay
 * via `delaySeconds`).
 *
 * - Honors prefers-reduced-motion: starts already `in`, no observer.
 * - IntersectionObserver setup is idempotent and cleaned up so StrictMode's
 *   double-invoked effects (dev) don't double-fire or leak. Once fired it
 *   unobserves itself.
 * - Elements already in view on load reveal on the observer's first callback.
 * - `children` may be a render function; it receives `shown` so descendants
 *   (e.g. CountUp) can gate their own animation on the reveal rather than mount.
 */
export default function Reveal({
  as: Tag = 'div',
  delay,
  delaySeconds,
  className = '',
  style,
  children,
  ...rest
}) {
  const ref = useRef(null)
  const [shown, setShown] = useState(() => prefersReducedMotion())

  useEffect(() => {
    if (shown) return
    const el = ref.current
    if (!el) return

    // No IntersectionObserver available: reveal immediately, never leave hidden.
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }

    let observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true)
            if (observer) {
              observer.disconnect()
              observer = null
            }
            break
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    observer.observe(el)

    return () => {
      if (observer) {
        observer.disconnect()
        observer = null
      }
    }
  }, [shown])

  const delayClass =
    delaySeconds == null && delay != null && delay >= 1 && delay <= 4
      ? ` d${delay}`
      : ''

  const mergedClassName =
    `reveal${shown ? ' in' : ''}${delayClass}${className ? ` ${className}` : ''}`

  const mergedStyle =
    delaySeconds != null
      ? { ...style, transitionDelay: `${delaySeconds}s` }
      : style

  return (
    <Tag ref={ref} className={mergedClassName} style={mergedStyle} {...rest}>
      {typeof children === 'function' ? children(shown) : children}
    </Tag>
  )
}
