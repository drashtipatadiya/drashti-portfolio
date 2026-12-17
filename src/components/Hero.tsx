import { motion } from 'motion/react'
import { useReducedMotion } from '../lib/motionPref'
import { useEffect, useRef, useState } from 'react'
import profileRound from '../../used images/photos/profile-round.webp'
import { Sticker } from './hero/doodle/Sticker'
import { cursorUrl } from './hero/doodle/sprites'

const easeOut = [0.16, 1, 0.3, 1] as const
const cyclingWords = [
  { word: 'Design', bg: 'bg-signal text-white' },
  { word: 'Build', bg: 'bg-[#6a5fc1] text-white' },
  { word: 'Ship', bg: 'bg-[#2f8f9d] text-white' },
]

const rise = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: easeOut } },
}

/** A headline word that rises out of a mask. */
function Word({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block overflow-hidden align-bottom pb-[0.12em]">
      <motion.span
        className="inline-block"
        variants={{
          hidden: { y: '110%', rotate: 3 },
          show: { y: '0%', rotate: 0, transition: { duration: 0.8, ease: easeOut } },
        }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export function Hero() {
  const reduce = !!useReducedMotion()
  const [wordIndex, setWordIndex] = useState(0)
  // on a first visit the logo intro is covering the page, so the hero waits for the curtain to lift
  const [introDelay] = useState(() => {
    try {
      return sessionStorage.getItem('intro-seen') ? 0 : 1.7
    } catch {
      return 0
    }
  })
  const roamRef = useRef<HTMLDivElement>(null)
  const [cursorPicked, setCursorPicked] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    const id = setInterval(() => setWordIndex((i) => (i + 1) % cyclingWords.length), 1800)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    document.body.style.cursor = cursorPicked ? `url(${cursorUrl()}) 2 2, auto` : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [cursorPicked])

  function getBounds() {
    const el = roamRef.current
    return { width: el?.clientWidth ?? 0, height: el?.clientHeight ?? 0 }
  }

  function handleCursor() {
    setCursorPicked((v) => !v)
    const message = cursorPicked ? 'Cursor back where it belongs' : 'You picked up the pixel cursor ↖'
    setToast(message)
    window.setTimeout(() => setToast((t) => (t === message ? null : t)), 2200)
  }

  return (
    <section id="top" className="relative">
      <div className="relative isolate w-full px-6 pt-28 pb-40 text-center md:px-10 md:pt-36 md:pb-56">
        <motion.div
          initial={reduce ? 'show' : 'hidden'}
          animate="show"
          transition={{ staggerChildren: 0.1, delayChildren: introDelay }}
        >
          <motion.p
            variants={rise}
            className="flex items-center justify-center gap-3 font-doodle-script text-[24px] text-doodle-ink/70 italic"
          >
            hi,{' '}
            <motion.img
              src={profileRound}
              alt="Drashti"
              className="h-9 w-9 rounded-full object-cover"
              variants={{
                hidden: { scale: 0, rotate: -40 },
                show: { scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 320, damping: 12 } },
              }}
              whileHover={{ rotate: [0, -14, 12, -8, 0], transition: { duration: 0.6 } }}
            />{' '}
            I&rsquo;m Drashti
          </motion.p>

          <motion.h1
            className="mx-auto mt-4 font-display text-[10vw] leading-[1.05] font-medium tracking-tight text-doodle-ink sm:text-[52px] md:text-[72px]"
            transition={{ staggerChildren: 0.09, delayChildren: 0.15 }}
          >
            <Word>I</Word>{' '}
            <motion.span
              className={`inline-block rounded-xl border-2 border-doodle-ink/70 px-4 py-1 font-doodle-sans font-bold ${cyclingWords[wordIndex].bg}`}
              style={{ boxShadow: '4px 5px 0 rgba(20,20,20,0.18)' }}
              variants={{
                hidden: { opacity: 0, y: -70, rotate: -14, scale: 0.8 },
                show: {
                  opacity: 1,
                  y: 0,
                  rotate: -2,
                  scale: 1,
                  transition: { type: 'spring', stiffness: 260, damping: 11, delay: 0.25 },
                },
              }}
            >
              {cyclingWords[wordIndex].word}
            </motion.span>{' '}
            <br />
            {['Products', 'that', 'people', 'use.'].map((w) => (
              <span key={w}>
                <Word>{w}</Word>{' '}
              </span>
            ))}
          </motion.h1>

          <motion.p
            variants={rise}
            transition={{ delay: 0.5 }}
            className="mx-auto mt-6 max-w-[56ch] text-center font-doodle-sans text-[16px] text-doodle-muted"
          >
            Product Designer with experience creating AI-powered SaaS and <br className="hidden md:block" />
            enterprise products. I transform complex workflows into intuitive, <br className="hidden md:block" />
            scalable digital experiences.
          </motion.p>

          <motion.div
            variants={{
              hidden: { opacity: 0, scale: 0.6 },
              show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 14, delay: 0.8 } },
            }}
            className="mx-auto mt-16 flex items-center justify-center gap-2 md:mt-24"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-doodle-sage opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-doodle-sage" />
            </span>
            <span className="font-doodle-sans text-[13px] font-medium text-doodle-ink">Open to work</span>
          </motion.div>
        </motion.div>

        <motion.div
          ref={roamRef}
          className="absolute inset-0"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.1 + introDelay }}
        >
          <Sticker
            label="cursor.png · pick me up"
            xPct={78}
            yPct={76}
            width={60}
            height={80}
            getBounds={getBounds}
            onActivate={handleCursor}
          >
            <img
              src={cursorUrl()}
              alt=""
              className={`h-full w-full ${cursorPicked ? 'opacity-25' : ''}`}
              style={{ imageRendering: 'pixelated' }}
              draggable={false}
            />
          </Sticker>

          {toast && (
            <span
              className="pointer-events-none absolute top-4 left-1/2 z-40 -translate-x-1/2 bg-doodle-paper px-3 py-1.5 font-doodle-pixel text-[11px] text-doodle-ink"
              style={{
                boxShadow:
                  '3px 0 0 var(--color-doodle-ink), -3px 0 0 var(--color-doodle-ink), 0 3px 0 var(--color-doodle-ink), 0 -3px 0 var(--color-doodle-ink)',
              }}
            >
              {toast}
            </span>
          )}
        </motion.div>
      </div>
    </section>
  )
}
