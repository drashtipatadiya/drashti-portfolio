import { animate, AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '../lib/motionPref'
import { useEffect, useState } from 'react'
import logoD from '../../used images/brand and logos/logo-d.png'

const KEY = 'intro-seen'
const NAME = 'Drashti Patadiya'

const paper = {
  backgroundColor: 'var(--color-doodle-cream)',
  backgroundImage: 'radial-gradient(color-mix(in srgb, var(--color-doodle-ink) 10%, transparent) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
}

/**
 * First-visit intro: the name is written onto cream paper letter by letter while a counter runs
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
          <motion.div className="absolute inset-y-0 left-0 w-1/2" style={paper} exit={exitHalf('-100%')} />
          <motion.div className="absolute inset-y-0 right-0 w-1/2" style={paper} exit={exitHalf('100%')} />

          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center px-6"
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
          >
            <motion.img
              src={logoD}
              alt=""
              className="h-9 w-auto"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            />

            <h1 className="mt-6 flex overflow-hidden pb-2 font-display text-[clamp(2.25rem,8vw,4.5rem)] leading-none text-doodle-ink">
              {NAME.split('').map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block whitespace-pre"
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ delay: 0.25 + i * 0.045, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  {ch}
                </motion.span>
              ))}
            </h1>

            <motion.p
              className="mt-3 font-doodle-script text-[26px] text-signal"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.5 }}
            >
              product designer
            </motion.p>

            <div className="mt-8 flex items-center gap-3 font-mono text-[11px] tracking-[.2em] text-doodle-ink/60">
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
