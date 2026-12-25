import { useEffect, useRef } from 'react'
import { mountSky, sceneZones } from '../sky/skyEngine'

/**
 * Le ciel animé derrière le texte. Purement décoratif : placé en premier enfant
 * d'un parent positionné, il se range autour des éléments [data-sky] du parent.
 */
export default function Sky({ am, pm, wind = 12, dx = 0.8, pop = 0, night = false, playing = true, className = '' }) {
  const canvasRef = useRef(null)
  const skyRef = useRef(null)
  const playingRef = useRef(playing)

  useEffect(() => {
    // Pas de canvas 2D (jsdom, navigateur bridé) : le dégradé CSS suffit.
    if (typeof ResizeObserver === 'undefined' || !canvasRef.current.getContext('2d')) return
    const sky = mountSky(canvasRef.current, { zones: sceneZones(am, pm), wind, dx, pop, night })
    if (!playingRef.current) sky.play(false)
    skyRef.current = sky
    return () => {
      sky.destroy()
      skyRef.current = null
    }
  }, [am, pm, wind, dx, pop, night])

  useEffect(() => {
    if (playingRef.current === playing) return
    playingRef.current = playing
    skyRef.current?.play(playing)
  }, [playing])

  return <canvas ref={canvasRef} aria-hidden="true" className={`sky-canvas ${className}`} />
}
