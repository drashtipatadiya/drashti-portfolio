import { animate, AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '../lib/motionPref'
import { useEffect, useState } from 'react'
import logoD from '../../used images/brand and logos/logo-d.png'

const KEY = 'intro-seen'

const paper = {
  backgroundColor: 'var(--color-doodle-cream)',
  backgroundImage: 'radial-gradient(color-mix(in srgb, var(--color-doodle-ink) 10%, transparent) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
}

/**
 * First-visit intro: the D logo pops in on cream paper while a line fills and a counter runs
 * to 100, then the paper splits down the middle and slides apart to reveal the page.
 */
export function Preloader() {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(() => {
    try {
      return !reduce && !sessionStorage.getItem(KEY)
    } catch {
      return false
    }
  })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!show) return
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* private mode: just play it again next time */
    }
    const counter = animate(0, 100, {
      duration: 1.5,
      delay: 0.2,
      ease: 'easeInOut',
      onUpdate: (v) => setCount(Math.round(v)),
    })
    const t = window.setTimeout(() => setShow(false), 1900)
    return () => {
      counter.stop()
      window.clearTimeout(t)
    }
  }, [show])

  const exitHalf = (x: string) => ({ x, transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] as const } })

  return (
    <AnimatePresence>
      {show && (
        <motion.div aria-hidden className="fixed inset-0 z-[200]" exit={{ transition: { duration: 0.9 } }}>
          <motion.div
            className="absolute inset-0"
            style={{ ...paper, clipPath: 'inset(0 49.9% 0 0)' }}
            exit={exitHalf('-50%')}
          />
          <motion.div
            className="absolute inset-0"
            style={{ ...paper, clipPath: 'inset(0 0 0 49.9%)' }}
            exit={exitHalf('50%')}
          />

          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center px-6"
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
          >
            <motion.img
              src={logoD}
              alt=""
              className="h-20 w-auto"
              initial={{ scale: 0.2, opacity: 0, rotate: -25 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 13 }}
            />

            <div className="mt-10 flex items-center gap-3 font-mono text-[11px] tracking-[.2em] text-doodle-ink/60">
              <div className="h-px w-32 overflow-hidden bg-doodle-ink/15">
                <motion.div
                  className="h-full origin-left bg-signal"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.5, delay: 0.2, ease: 'easeInOut' }}
                />
              </div>
              <span className="w-9 text-right tabular-nums">{String(count).padStart(3, '0')}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
