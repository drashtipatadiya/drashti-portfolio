import { motion, useScroll, useTransform, type Variants } from 'motion/react'
import { useReducedMotion } from '../lib/motionPref'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { projects, type Project } from '../content'
import { PaperPlaneTilt } from '@phosphor-icons/react'
import { Reveal } from './Reveal'

/** The sticky-stack effect needs real vertical room for both the card and its
 * sliver offset; below this width a plain list reads better than a cramped stack. */
const STACK_MIN_WIDTH = 768

function useCanStack() {
  const [canStack, setCanStack] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${STACK_MIN_WIDTH}px)`)
    const update = () => setCanStack(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return canStack
}

const NAV_OFFSET = 96 // px — keeps every sticky card clear of the floating nav pill

const pad = (n: number) => String(n).padStart(2, '0')

// Each project is a postcard: a short note from Drashti on the left, the "photo" on the right.
const notes: Record<string, string> = {
  'ev-charging-station-finder': 'Dear driver, I found you a charger, a slot and a way to pay, all in one place.',
  veloura: 'Dear you, your next appointment is three taps away. Pick a salon, pick a time, done.',
  'resume-builder-web-design': 'Dear job seeker, here is a calm place to turn a messy history into a clean one-pager.',
  'roast-coffee-branding': 'Dear coffee lover, meet the beans. They have faces, feelings and a very good pour-over.',
}

// perforated edge, same trick as the stamp on the Contact page
const perforated = {
  mask: 'linear-gradient(black 0 0) center / calc(100% - 8px) calc(100% - 8px) no-repeat, radial-gradient(circle,transparent 2px,black 2.5px) -5px -5px / 10px 10px',
} as React.CSSProperties

/** A scalloped-edge postcard, like the one on the Contact page. */
function Postcard({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div className="drop-shadow-[0_14px_18px_rgba(31,39,68,0.16)]">
      <div
        className={`postcard relative bg-doodle-paper p-2 ${index % 2 ? 'md:-rotate-[0.6deg]' : 'md:rotate-[0.6deg]'}`}
      >
        {children}
      </div>
    </div>
  )
}

const ease = [0.16, 1, 0.3, 1] as const
const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } } }
const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
}
// the handwritten note is "written" left to right
const write: Variants = {
  hidden: { opacity: 0, clipPath: 'inset(0 100% 0 0)' },
  show: { opacity: 1, clipPath: 'inset(0 0% 0 0)', transition: { duration: 1.1, ease: 'easeOut' } },
}
// the photo lands on the card and settles
const land: Variants = {
  hidden: { opacity: 0, x: 60, rotate: 5 },
  show: { opacity: 1, x: 0, rotate: 0.8, transition: { duration: 0.8, ease } },
}
// the postmark is stamped down last
const stamp: Variants = {
  hidden: { opacity: 0, scale: 1.8, rotate: 10 },
  show: { opacity: 1, scale: 1, rotate: -14, transition: { type: 'spring', stiffness: 300, damping: 14, delay: 0.7 } },
}

function CardBody({ project, index, total }: { project: Project; index: number; total: number }) {
  const reduce = useReducedMotion()

  return (
    <motion.div
      className="relative grid grid-cols-1 items-center gap-8 p-5 sm:p-8 md:grid-cols-12 md:gap-10 md:p-10"
      variants={container}
      initial={reduce ? 'show' : 'hidden'}
      whileInView="show"
      viewport={{ once: true, amount: 0.35 }}
    >
      <div className="md:order-1 md:col-span-5">
        <motion.p variants={rise} className="font-mono text-[11px] tracking-[.2em] text-signal uppercase">
          Postcard {pad(index + 1)} / {pad(total)}
        </motion.p>
        <motion.h3
          variants={rise}
          className="mt-3 font-display text-[26px] leading-tight font-medium tracking-tight text-doodle-ink md:text-[32px]"
        >
          {project.name}
        </motion.h3>
        <motion.span
          variants={rise}
          className="mt-4 inline-block rounded-full border border-doodle-ink/20 px-3 py-1.5 font-doodle-sans text-[13px] text-doodle-ink/70"
        >
          {project.category}
        </motion.span>
        <motion.p
          variants={rise}
          className="mt-4 max-w-[42ch] font-doodle-sans text-[15px] leading-relaxed text-doodle-ink/65"
        >
          {project.description}
        </motion.p>
        <motion.p
          variants={write}
          className="mt-5 max-w-[34ch] font-doodle-script text-[25px] leading-[1.15] text-signal"
        >
          {notes[project.slug]}
          <span className="mt-1 block text-[22px] text-signal/70">&mdash; Drashti</span>
        </motion.p>
        <motion.div variants={rise}>
          <Link
            to={`/works/${project.slug}`}
            className="group mt-6 inline-flex items-center gap-2 bg-doodle-cobalt px-6 py-3 font-doodle-pixel text-[13px] text-doodle-cream transition-colors hover:bg-doodle-cobalt-dark"
          >
            Read the story
            <PaperPlaneTilt
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-2 group-hover:-translate-y-2 group-hover:rotate-12"
            />
          </Link>
        </motion.div>
      </div>

      {/* the "photo side": a perforated, stamp-like frame */}
      <Link to={`/works/${project.slug}`} className="group relative block md:order-2 md:col-span-7">
        <motion.div variants={land}>
          <motion.div
            className="bg-[#e3e8ff] p-3 shadow-sm"
            style={perforated}
            whileHover={reduce ? undefined : { rotate: -0.6, y: -6 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          >
            <div className="overflow-hidden">
              <motion.img
                src={project.cover}
                alt={project.coverAlt}
                loading="lazy"
                className="aspect-[16/10] h-full w-full object-cover object-top"
                whileHover={reduce ? undefined : { scale: 1.05 }}
                transition={{ duration: 0.6, ease }}
              />
            </div>
            <p className="pt-2 text-center font-mono text-[10px] tracking-widest text-signal uppercase">
              {project.coverAlt.split(' ').slice(0, 3).join(' ')}
            </p>
          </motion.div>
        </motion.div>
        {/* postmark */}
        <motion.span
          aria-hidden
          variants={stamp}
          className="absolute -top-4 -right-3 grid size-16 place-items-center rounded-full border border-dashed border-signal/45 bg-doodle-paper/80 text-center font-mono text-[8px] leading-tight tracking-wider text-signal/70 uppercase transition-transform duration-500 group-hover:rotate-[20deg]"
        >
          Works
          <br />
          {pad(index + 1)}&middot;{pad(total)}
        </motion.span>
      </Link>
    </motion.div>
  )
}

/** One card in the scroll-driven stack. Sticks below the nav, then scales down
 * slightly (leaving a sliver visible) as the next card slides over it. */
function StackCard({
  project,
  index,
  total,
  containerRef,
}: {
  project: Project
  index: number
  total: number
  containerRef: React.RefObject<HTMLDivElement | null>
}) {
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] })
  const segStart = index / total
  const segEnd = (index + 1) / total
  const isLast = index === total - 1

  const scale = useTransform(scrollYProgress, isLast ? [0, 1] : [segStart, segEnd], isLast ? [1, 1] : [1, 0.93])

  // Absolutely positioned so each card's sticky range extends all the way to
  // the bottom of the shared stack container — once a card sticks it stays
  // pinned (and visible as a sliver behind later cards) instead of scrolling
  // away when its own "slot" ends.
  return (
    <div className="absolute inset-x-0 bottom-0" style={{ top: `${index * 100}vh` }}>
      <div className="sticky" style={{ top: NAV_OFFSET + index * 16, zIndex: index + 1 }}>
        <motion.div style={{ scale, transformOrigin: 'top center' }}>
          <Postcard index={index}>
            <CardBody project={project} index={index} total={total} />
          </Postcard>
        </motion.div>
      </div>
    </div>
  )
}

function StaticWorkList() {
  return (
    <div className="mt-14 flex flex-col gap-10">
      {projects.map((project, i) => (
        <Reveal key={project.slug} delay={0.05}>
          <Postcard index={i}>
            <CardBody project={project} index={i} total={projects.length} />
          </Postcard>
        </Reveal>
      ))}
    </div>
  )
}

export function CaseStudyCards() {
  // The sticky-stack is a scroll-position layering effect, not rapid/parallax
  // motion, so it stays on even under prefers-reduced-motion — only viewport
  // width (useCanStack) decides whether it's shown.
  const canStack = useCanStack()
  const containerRef = useRef<HTMLDivElement>(null)
  if (!canStack) return <StaticWorkList />

  return (
    <div ref={containerRef} className="relative mt-20" style={{ height: `${projects.length * 100}vh` }}>
      {projects.map((project, i) => (
        <StackCard key={project.slug} project={project} index={i} total={projects.length} containerRef={containerRef} />
      ))}
    </div>
  )
}

export function SelectedWork() {
  return (
    <section id="work" className="px-6 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <div className="text-center">
            <p className="font-hand text-[26px] text-ink/70">explore my work</p>
            <h2 className="mt-2 font-display text-[40px] leading-[1.05] font-medium tracking-tight md:text-[52px]">
              Selected <span className="italic">Works</span>
            </h2>
          </div>
        </Reveal>

        <CaseStudyCards />
      </div>
    </section>
  )
}
