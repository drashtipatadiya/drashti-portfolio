import { ArrowUpRight, Check, Copy, PaperPlaneTilt } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { email, photos, resumeUrl, socials } from '../content'
import { Reveal } from '../components/Reveal'

const field = 'block w-full border-b border-ink/25 py-2 text-base font-normal outline-none placeholder:text-ink/45 focus:border-signal focus:shadow-[0_1px_0_#16309a]'
const label = 'block font-mono text-xs tracking-wider uppercase'

export function Contact() {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle')
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copyEmail() {
    window.clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(email)
      setCopyState('copied')
      timer.current = window.setTimeout(() => setCopyState('idle'), 2500)
    } catch {
      setCopyState('manual')
    }
  }

  // Send in the background (no page reload / redirect to another site) and confirm on the postcard.
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (sendState === 'sending') return
    const form = e.currentTarget
    setSendState('sending')
    // Never leave the button stuck: give up after 12 s and show the fallback message.
    const abort = new AbortController()
    const giveUp = window.setTimeout(() => abort.abort(), 12000)
    try {
      const res = await fetch('https://formsubmit.co/ajax/' + email, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
        signal: abort.signal,
      })
      const data: { success?: string | boolean } = await res.json().catch(() => ({}))
      if (!res.ok || data.success === false || data.success === 'false') throw new Error('not sent')
      form.reset()
      setSendState('sent')
    } catch {
      setSendState('error')
    } finally {
      window.clearTimeout(giveUp)
    }
  }

  return (
    <section className="mx-auto grid min-h-screen max-w-[1230px] items-center gap-12 px-5 pt-28 pb-24 sm:px-10 lg:grid-cols-[4fr_6fr] lg:gap-16 lg:pt-36">
      <Reveal>
        <p className="flex items-center gap-2 text-sm font-medium">
          <span className="size-2.5 rounded-full bg-sage ring-4 ring-sage-light" />
          Open to full-time design roles
        </p>
        <h1 className="mt-7 font-display text-6xl leading-[1.06] tracking-[-0.055em] sm:text-7xl xl:text-[88px]">
          Drop me <br /><em className="relative text-signal">a line.
            <svg aria-hidden viewBox="0 0 220 22" className="absolute -bottom-3 left-0 w-full fill-none stroke-current" strokeWidth="3" strokeLinecap="round">
              <path d="M4 16 Q90 -2 215 8 Q115 7 57 19" />
            </svg>
          </em>
        </h1>
        <p className="mt-9 max-w-[36ch] leading-relaxed text-ink/70">
          Hiring a product designer? Tell me about your team and what you’re building. I usually reply within a day or two.
        </p>
        <a href={'mailto:' + email} className="mt-6 inline-flex items-center gap-1 font-medium underline underline-offset-4 hover:text-signal">{email}<ArrowUpRight /></a>
        <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {[...socials, { label: 'Resume', href: resumeUrl }].map(item => (
            <a key={item.href} href={item.href} target={item.href === resumeUrl ? "_self" : "_blank"} rel="noreferrer" className="inline-flex items-center gap-1 hover:text-signal">{item.label}<ArrowUpRight /></a>
          ))}
        </div>
      </Reveal>

      <Reveal className="min-w-0 drop-shadow-[0_14px_18px_rgba(31,39,68,0.16)]">
        <form
          action={'https://formsubmit.co/' + email}
          method="post"
          onSubmit={send}
          className="postcard relative bg-doodle-paper p-2 lg:rotate-1 transition-transform lg:focus-within:rotate-0"
        >
          <input type="hidden" name="_subject" value="New message from Drashti’s portfolio" />
          <input type="hidden" name="_template" value="table" />
          <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
          <div className="p-5 sm:p-9">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] tracking-[.2em] text-signal uppercase">Postcard to</p>
                <p className="font-doodle-script text-3xl text-signal sm:text-4xl">Drashti Patadiya</p>
              </div>
              <div aria-hidden className="relative rotate-6 bg-[#e3e8ff] p-2 shadow-sm transition-transform hover:-rotate-6" style={{mask:'linear-gradient(black 0 0) center / calc(100% - 8px) calc(100% - 8px) no-repeat, radial-gradient(circle,transparent 2px,black 2.5px) -5px -5px / 10px 10px'}}>
                <img alt="" src={photos.avatar} className="h-16 w-14 bg-iris-periwinkle object-cover sm:h-20 sm:w-18" />
                <p className="pt-1 text-center font-mono text-[10px] tracking-widest text-signal">INDIA</p>
              </div>
            </div>
            <fieldset className="mt-6">
              <legend className={label}>What’s this about?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {['Job opportunity', 'Collaboration', 'Just saying hi'].map((topic,i) => (
                  <label key={topic} className="cursor-pointer rounded-full border border-ink/20 px-3 py-2 text-sm transition-transform active:scale-95 has-checked:border-signal has-checked:bg-signal has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal hover:border-signal">
                    <input type="radio" name="topic" value={topic} defaultChecked={i===0} className="sr-only" />{topic}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              <label><span className={label}>Your name</span><input required pattern=".*\S.*" autoComplete="name" name="name" maxLength={80} placeholder="Full name" className={field} /></label>
              <label><span className={label}>Your email</span><input required type="email" autoComplete="email" name="email" placeholder="you@company.com" className={field} /></label>
            </div>
            <label className="mt-7 block">
              <span className={label}>Message</span>
              <textarea data-lenis-prevent onChange={e => e.currentTarget.setCustomValidity(e.currentTarget.value.trim() ? "" : "Please write a message.")} required name="message" rows={3} maxLength={900} placeholder="Tell me a little about it…" className={field + ' resize-y leading-8'} />
            </label>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button type="submit" disabled={sendState === 'sending'} className="group flex cursor-pointer disabled:cursor-wait disabled:opacity-70 items-center gap-2 bg-doodle-cobalt px-6 py-3 transition-transform active:scale-95 font-doodle-pixel text-[13px] text-doodle-cream transition-colors hover:bg-doodle-cobalt-dark">
                {sendState === 'sending' ? 'Sending…' : 'Send email'}{' '}
                <PaperPlaneTilt size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </button>
              <button
                type="button"
                onClick={copyEmail}
                className="flex min-w-32 cursor-pointer items-center justify-center gap-2 rounded-none transition-transform active:scale-95 border border-signal/25 px-4 py-3 text-sm font-medium text-signal transition-colors hover:bg-signal/5"
              >
                {copyState === 'copied' ? <Check size={18} /> : <Copy size={18} />}
                <span aria-live="polite">{copyState === 'copied' ? 'Copied!' : 'Copy email'}</span>
              </button>
            </div>
            {sendState === 'sent' && (
              <p role="status" className="mt-4 font-doodle-script text-2xl text-signal">Sent! Thank you, I’ll reply soon.</p>
            )}
            {sendState === 'error' && (
              <p role="alert" className="mt-4 text-sm text-doodle-ink">
                Couldn’t send that. Please email me directly at <a className="underline" href={'mailto:' + email}>{email}</a>.
              </p>
            )}
            {copyState === 'manual' && (
              <p role="status" className="mt-3 text-sm">Copy this address manually: <span className="select-all">{email}</span></p>
            )}
          </div>
        </form>
      </Reveal>
    </section>
  )
}
