import { AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '../lib/motionPref'
import { useEffect, useState } from 'react'
import logoD from '../../used images/brand and logos/logo-d.png'
import { sparkleUrl } from './hero/doodle/sprites'

const KEY = 'intro-seen'
const sparkle = sparkleUrl(4)

// four pixel sparkles twinkle around the logo
const sparks = [
  { x: -64, y: -44, delay: 0.35 },
  { x: 62, y: -52, delay: 0.5 },
  { x: -58, y: 46, delay: 0.65 },
  { x: 66, y: 40, delay: 0.8 },
]

/** First-visit intro: the D logo pops in over cream paper, a blue line fills, then the paper lifts away. */
export function Preloader() {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(() => {
    try {
      return !reduce && !sessionStorage.getItem(KEY)
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (!show) return
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* private mode: just play it again next time */
    }
    const t = window.setTimeout(() => setShow(false), 1900)
    return () => window.clearTimeout(t)
  }, [show])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          aria-hidden
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-doodle-cream"
          style={{
            backgroundImage:
              'radial-gradient(color-mix(in srgb, var(--color-doodle-ink) 10%, transparent) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
          exit={{ y: '-100%', transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] } }}
        >
          <div className="relative">
            <motion.img
              src={logoD}
              alt=""
              className="h-14 w-auto"
              initial={{ scale: 0.3, opacity: 0, rotate: -20 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            />
            {sparks.map((s, i) => (
              <motion.img
                key={i}
                src={sparkle}
                alt=""
                className="absolute top-1/2 left-1/2 size-5 [image-rendering:pixelated]"
                style={{ marginLeft: s.x - 10, marginTop: s.y - 10 }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.3, 1], opacity: [0, 1, 0.9] }}
                transition={{ duration: 0.5, delay: s.delay }}
              />
            ))}
          </div>
          <motion.p
            className="mt-6 font-doodle-script text-[28px] text-signal"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
          >
            hi, I&rsquo;m Drashti
          </motion.p>
          <div className="mt-5 h-[3px] w-40 overflow-hidden bg-signal/15">
            <motion.div
              className="h-full origin-left bg-signal"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1.3, delay: 0.3, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
