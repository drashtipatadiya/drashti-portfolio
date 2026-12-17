import { ArrowUpRight } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useReducedMotion } from '../lib/motionPref'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { email, mailtoHref, nav, resumeUrl, socials } from '../content'
import { RunnerGame } from './footer/RunnerGame'
import { Clouds } from './footer/scenery'
import { SKY_GRADIENT } from './footer/sceneryTiles'

const navLinks = [...nav.map((n) => ({ label: n.label, to: n.href })), { label: 'Resume', to: resumeUrl }]

// social links lean a little, like notes pinned to a board; borders stay hairline like the Contact page
const tilts = [-2, 1.5, -1, 2]

const ease = [0.16, 1, 0.3, 1] as const
const headline = [['Let\u2019s', 'get'], ['connected']]

export function Footer() {
  const [year] = useState(() => new Date().getFullYear())
  const reduce = useReducedMotion()

  // Entrance props: fade/slide in once when scrolled into view (skipped for reduced motion).
  const enter = (delay = 0, y = 24) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.7, delay, ease },
        }

  return (
    <footer className="relative mt-40 md:mt-64">
      <div className="relative overflow-hidden" style={{ background: SKY_GRADIENT }}>
        <Clouds />

        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pt-16 pb-10 md:px-10 md:pt-20 md:pb-12">
          <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
            <div className="max-w-[560px]">
              <motion.h2
                className="font-display text-[44px] leading-[1.02] font-medium tracking-tight text-doodle-ink md:text-[64px]"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.3 }}
                transition={{ staggerChildren: 0.12, delayChildren: 0.1 }}
              >
                {headline.map((line, li) => (
                  <span key={li} className="block">
                    {line.map((word) => (
                      <span key={word} className="inline-block overflow-hidden pr-[0.18em] pb-[0.12em] align-bottom">
                        <motion.span
                          className="inline-block"
                          variants={{
                            hidden: { y: '110%', rotate: 4 },
                            show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease } },
                          }}
                        >
                          {word}
                        </motion.span>
                      </span>
                    ))}
                  </span>
                ))}
              </motion.h2>
              <motion.p {...enter(0.45)} className="mt-6 font-doodle-sans text-[15px] text-doodle-ink/70">
                Jump the pixel cat below and hit me up with your high score.
              </motion.p>
              <motion.a
                {...enter(0.55)}
                href={mailtoHref}
                whileHover={reduce ? undefined : { x: 3 }}
                className="mt-5 inline-flex items-center gap-1 font-doodle-sans text-[16px] font-medium text-doodle-ink underline decoration-doodle-ink/40 underline-offset-4 transition-colors hover:text-signal hover:decoration-signal"
              >
                {email}
                <ArrowUpRight size={16} />
              </motion.a>
            </div>

            <div className="flex flex-col gap-8 md:items-end">
              <div className="flex max-w-[380px] flex-wrap gap-3.5 md:justify-end">
                {socials.map((s, i) => {
                  const tilt = tilts[i % tilts.length]
                  return (
                    <motion.a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      initial={reduce ? false : { opacity: 0, scale: 0.4, rotate: tilt * 4 }}
                      whileInView={{ opacity: 1, scale: 1, rotate: tilt }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.3 + i * 0.1 }}
                      whileHover={reduce ? undefined : { y: -5, rotate: 0, scale: 1.08 }}
                      whileTap={reduce ? undefined : { scale: 0.95 }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-doodle-ink/20 bg-doodle-paper/75 px-4 py-2 font-doodle-sans text-[14px] text-doodle-ink shadow-sm transition-colors hover:border-signal hover:text-signal"
                    >
                      {s.label}
                      <ArrowUpRight size={13} weight="bold" />
                    </motion.a>
                  )
                })}
              </div>

              <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 md:justify-end">
                {navLinks.map((link, i) => (
                  <motion.span key={link.label} {...enter(0.5 + i * 0.06, 12)}>
                    <Link
                      to={link.to}
                      className="group relative font-doodle-sans text-[14px] text-doodle-ink/70 transition-colors hover:text-doodle-cobalt"
                    >
                      {link.label}
                      <span
                        aria-hidden
                        className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-doodle-cobalt transition-transform duration-300 group-hover:scale-x-100"
                      />
                    </Link>
                  </motion.span>
                ))}
              </nav>
            </div>
          </div>
        </div>

        <motion.div
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0 },
                whileInView: { opacity: 1 },
                viewport: { once: true, amount: 0.2 },
                transition: { duration: 1, ease },
              })}
        >
          <RunnerGame />
        </motion.div>

        {/* the soil under the meadow carries the sign-off */}
        <p className="relative -mt-0.5 bg-doodle-sage px-6 pt-[calc(1.25rem+2px)] pb-5 text-center font-doodle-sans text-[12px] text-doodle-paper">
          © {year} Drashti Patadiya. Designed &amp; coded by me — with coffee and Claude.
        </p>
      </div>
    </footer>
  )
}
