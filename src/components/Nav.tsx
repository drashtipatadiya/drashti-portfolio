import { EnvelopeSimple, FileText, FolderSimple, List, Smiley, X } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '../lib/motionPref'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import logoD from '../../used images/brand and logos/logo-d.png'
import { mailtoHref, nav, resumeUrl } from '../content'

const easeOut = [0.16, 1, 0.3, 1] as const
const linkItems = [...nav.filter((item) => item.href !== '/'), { label: 'Resume', href: resumeUrl }]

const icons: Record<string, typeof FolderSimple> = {
  '/works': FolderSimple,
  [resumeUrl]: FileText,
  '/about': Smiley,
  '/contact': EnvelopeSimple,
}

export function Nav() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4 md:pt-5"
      initial={reduce ? false : { y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, delay: 0.2, ease: easeOut }}
    >
      <div className="mx-auto flex w-fit items-center gap-3">
        <motion.div
          whileHover={reduce ? undefined : { rotate: -12, scale: 1.1 }}
          whileTap={reduce ? undefined : { scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 400, damping: 12 }}
        >
          <Link
            to="/"
            aria-label="Home"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/8 bg-paper/90 backdrop-blur-md"
          >
            <img src={logoD} alt="Drashti" className="h-5 w-auto" />
          </Link>
        </motion.div>

        <nav className="hidden items-center gap-6 rounded-full border border-ink/8 bg-paper/90 px-6 py-3 text-[14px] backdrop-blur-md sm:flex">
          {linkItems.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
            const Icon = icons[item.href]
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? 'page' : undefined}
                className={`group relative flex items-center gap-1.5 transition-colors hover:text-ink ${
                  active ? 'font-semibold text-ink' : 'text-ink/40'
                }`}
              >
                {Icon && (
                  <Icon
                    size={16}
                    className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-[-8deg]"
                  />
                )}
                {item.label}
              </Link>
            )
          })}
        </nav>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/8 bg-paper/90 text-ink/60 backdrop-blur-md sm:hidden"
        >
          {open ? <X size={16} /> : <List size={16} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: easeOut }}
            className="mx-auto mt-2 w-[calc(100%-2rem)] max-w-[260px] rounded-2xl border border-ink/8 bg-paper/95 p-5 backdrop-blur-md sm:hidden"
          >
            <nav className="flex flex-col gap-1 text-[15px]">
              {linkItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname.startsWith(item.href) ? 'page' : undefined}
                  className="py-2 text-ink/70 transition-colors hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink"
                >
                  {item.label}
                </Link>
              ))}
              <a
                href={mailtoHref}
                className="mt-1 flex items-center gap-2 py-2 text-ink/70 transition-colors hover:text-ink"
              >
                <EnvelopeSimple size={16} />
                Email
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
