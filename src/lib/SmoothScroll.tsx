import { useReducedMotion } from './motionPref'
import Lenis from 'lenis'
import { useEffect } from 'react'
import { gsap, ScrollTrigger } from './gsap'

/**
 * Wires Lenis's inertial scroll into GSAP's ticker so ScrollTrigger stays in
 * sync, and skips initialising Lenis entirely under prefers-reduced-motion
 * (native scroll is left alone in that case).
 */
export function SmoothScroll() {
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return

    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)

    function tick(time: number) {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [reduce])

  return null
}
