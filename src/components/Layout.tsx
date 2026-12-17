import { motion, useMotionValue, useMotionValueEvent, useScroll } from 'motion/react'
import { useReducedMotion } from '../lib/motionPref'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import leafShadow from '../../used images/brand and logos/leaf-shadow.png'
import { SmoothScroll } from '../lib/SmoothScroll'
import { Footer } from './Footer'
import { Nav } from './Nav'
import { Preloader } from './Preloader'

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const leafOpacity = useMotionValue(1)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    const remaining = document.documentElement.scrollHeight - window.innerHeight - y
    leafOpacity.set(Math.min(1, Math.max(0, (remaining - 150) / 750)))
  })
  return (
    <div className="relative min-h-screen text-ink">
      <div aria-hidden className="grain fixed inset-0 z-0 bg-white" />
      {/* The leaf shadow fades out over the last stretch of the page so it never shows inside the footer. */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          opacity: leafOpacity,
          backgroundImage: `url(${leafShadow})`,
          backgroundSize: 'cover',
          backgroundPosition: 'top right',
          backgroundRepeat: 'no-repeat',
        }}
      />
      <SmoothScroll />
      <Preloader />
      <div className="relative z-10">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <Nav />
        <motion.main
          id="main"
          key={pathname}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.main>
        <Footer />
      </div>
    </div>
  )
}
