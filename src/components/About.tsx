import { AboutHeading } from './AboutHeading'
import { Toolkit } from './Toolkit'
import { Briefcase } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useReducedMotion } from '../lib/motionPref'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { aboutStory, journey, photos } from '../content'
import { Reveal } from './Reveal'

function KickerLabel({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-2 font-doodle-pixel text-[11px] tracking-[0.1em] text-doodle-cobalt uppercase">
      <span className="h-2.5 w-2.5 bg-doodle-cobalt" aria-hidden />
      {children}
    </p>
  )
}

function Tag({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1.5 font-doodle-pixel text-[9px] font-medium tracking-wide text-doodle-paper ${className ?? ''}`}
    >
      {children}
    </span>
  )
}

const prints = [photos.profileAlt, photos.headshot, photos.candid1]

function PhotoCollage() {
  const reduce = useReducedMotion()
  const [front, setFront] = useState(0)
  const [offset, setOffset] = useState(0)
  const [exit, setExit] = useState(0)
  const start = useRef<number | null>(null)
  const dragged = useRef(false)

  function advance() {
    setFront(i => (i + 1) % prints.length)
    setExit(0)
    setOffset(0)
  }

  function turn(direction: number) {
    if (exit) return
    if (reduce) advance()
    else setExit(direction)
  }

  return (
    <button
      type="button"
      aria-label={`Show next photo of Drashti, photo ${front + 1} of ${prints.length}`}
      className="relative mx-auto block aspect-[7/9] w-full max-w-[240px] touch-pan-y cursor-grab rounded-sm select-none active:cursor-grabbing focus-visible:outline-offset-8 md:max-w-[280px]"
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0 || exit) return
        e.currentTarget.setPointerCapture(e.pointerId)
        start.current = e.clientX
        dragged.current = false
      }}
      onPointerMove={e => {
        if (start.current === null || !e.currentTarget.hasPointerCapture(e.pointerId)) return
        const dx = e.clientX - start.current
        if (Math.abs(dx) > 5) dragged.current = true
        if (dragged.current && !reduce) setOffset(Math.max(-95, Math.min(95, dx)))
      }}
      onPointerUp={e => {
        if (start.current === null || !e.currentTarget.hasPointerCapture(e.pointerId)) return
        const dx = e.clientX - start.current
        start.current = null
        setOffset(0)
        if (Math.abs(dx) >= 45) {
          dragged.current = true
          turn(Math.sign(dx))
        }
      }}
      onLostPointerCapture={e => {
        if (!e.isPrimary) return
        start.current = null
        setOffset(0)
      }}
      onClick={e => {
        if (!e.detail || !dragged.current) turn(-1)
      }}
    >
      {prints.map((src, index) => {
        const depth = (index - front + prints.length) % prints.length
        const leaving = depth === 0 && exit !== 0
        const x = depth ? depth * 5 : leaving ? exit * 125 : offset
        return (
          <motion.img
            key={src}
            src={src}
            alt=""
            draggable={false}
            initial={false}
            style={{ zIndex: prints.length - depth }}
            animate={{
              x,
              y: leaving ? -12 : depth * 4,
              rotate: depth ? depth * 5 : -3 + x / 10,
              opacity: leaving ? 0 : 1,
            }}
            transition={reduce || (!depth && offset && !exit)
              ? { duration: 0 }
              : { duration: leaving ? 0.23 : 0.34, ease: [0.22, 0.7, 0.28, 1] }}
            onAnimationComplete={leaving ? advance : undefined}
            className="pointer-events-none absolute inset-0 h-full w-full rounded-sm border-4 border-doodle-paper object-cover shadow-[0_18px_30px_-16px_rgba(20,19,17,0.35)]"
          />
        )
      })}
    </button>
  )
}

function CompanyLogo({ item }: { item: (typeof journey)[number] }) {
  const [loaded, setLoaded] = useState(false)
  const domain = new URL(item.website).hostname
  return (
    <a href={item.website} target="_blank" rel="noreferrer" aria-label={`Visit ${item.company}`}
      className="relative grid size-11 place-items-center overflow-hidden rounded-full border border-ink/15 bg-white text-xs font-bold text-signal shadow-sm hover:border-signal">
      {!loaded && item.initials}
      <img
        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
        alt=""
        referrerPolicy="no-referrer"
        onLoad={e => setLoaded(e.currentTarget.naturalWidth >= 24)}
        className={loaded ? 'absolute size-8 rounded-md object-contain' : 'absolute opacity-0'}
      />
    </a>
  )
}

export function About() {
  return (
    <>
      <section className="px-6 pt-32 pb-20 md:px-10 md:pt-40 md:pb-28">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <Reveal delay={0.1} className="order-1 lg:col-span-5">
            <PhotoCollage />
          </Reveal>

          <Reveal className="relative order-2 lg:col-span-7">
            <KickerLabel>about me</KickerLabel>
            <h1 className="mt-4 font-display text-[36px] leading-[1.15] font-medium text-balance text-doodle-ink md:text-[46px]">
              I build the parts of a product that people never think about.
            </h1>
            <p className="mt-6 max-w-[56ch] font-doodle-sans text-[16px] leading-relaxed text-doodle-muted">
              I&rsquo;m Drashti Patadiya, a product designer in India designing AI,
              SaaS and music tech products. I turn complex products into simple,
              finished-feeling experiences, using design systems for consistency and
              AI tools to explore faster.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="px-6 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto max-w-[800px]">
          <Reveal>
            <h2 className="font-display text-[30px] font-medium tracking-tight text-doodle-ink md:text-[36px]">
              Hi, I&rsquo;m Drashti Patadiya
            </h2>
            <p className="mt-4 -rotate-1 font-doodle-hand text-[20px] font-bold text-doodle-cobalt">
              A Product Designer turning complex ideas into simple, meaningful
              digital experiences.
            </p>
            <p className="mt-8 font-display text-[22px] font-medium text-doodle-ink italic">
              From drawing on paper to designing experiences.
            </p>
          </Reveal>

          <div className="mt-6 flex flex-col gap-5">
            {aboutStory.map((paragraph, i) => (
              <Reveal key={paragraph.slice(0, 24)} delay={i * 0.04}>
                <p className="font-doodle-sans text-[16px] leading-relaxed text-doodle-muted">{paragraph}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <Link
              to="/contact"
              className="mt-10 inline-flex items-center bg-doodle-cobalt px-6 py-3 font-doodle-pixel text-[13px] text-doodle-cream transition-colors hover:bg-doodle-cobalt-dark"
            >
              Let&rsquo;s work together
            </Link>
          </Reveal>
        </div>
      </section>

      <Toolkit />

      <section aria-labelledby="journey-title" className="px-6 pb-24 md:px-10 md:pb-32">
        <div className="mx-auto max-w-[960px]">
          <Reveal>
            <AboutHeading id="journey-title" icon={Briefcase}>My Journey</AboutHeading>
          </Reveal>

          <ol className="mt-8 rounded-2xl bg-white/80 p-4 backdrop-blur-sm sm:p-8">
            {journey.map((item, i) => {
              return (
                <li key={item.company} className="relative grid grid-cols-[44px_1fr] gap-4 pb-10 last:pb-0 sm:gap-6 sm:pb-12">
                  {i < journey.length - 1 && (
                    <span aria-hidden className="absolute top-11 bottom-0 left-[21px] w-0.5 bg-signal/20" />
                  )}
                  <CompanyLogo item={item} />
                  <Reveal className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3 className="font-display text-[23px] font-medium leading-tight sm:text-[26px]">{item.company}</h3>
                      {item.current && <Tag className="bg-doodle-sage">Current</Tag>}
                    </div>
                    <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                      <p className="text-[15px] font-medium text-signal">{item.role}</p>
                      <p className="font-mono text-[13px] text-ink/70">{item.period}</p>
                    </div>
                    <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-ink/75">{item.body}</p>
                  </Reveal>
                </li>
              )
            })}
          </ol>

        </div>
      </section>
    </>
  )
}
