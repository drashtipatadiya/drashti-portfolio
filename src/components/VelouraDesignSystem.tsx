import { Heart, Star } from '@phosphor-icons/react'

// Brand tokens sampled from the original Veloura design-system artwork.
const PINK = '#e85d75'
const colors = [
  { name: 'Primary pink', hex: PINK, text: '#fff' },
  { name: 'Light pink', hex: '#fff0f3', text: '#e85d75' },
  { name: 'Light gray', hex: '#f3f4f6', text: '#6b7280' },
  { name: 'Dark gray', hex: '#6b7280', text: '#fff' },
  { name: 'White', hex: '#ffffff', text: '#6b7280' },
  { name: 'Black', hex: '#1a1a1a', text: '#fff' },
]
const weights = [
  { label: 'Regular', weight: 400 },
  { label: 'Medium', weight: 500 },
  { label: 'Semibold', weight: 600 },
  { label: 'Bold', weight: 700 },
]

const sans = { fontFamily: '-apple-system, "SF Pro Display", "Inter", system-ui, sans-serif' }

function Label({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase" style={{ color: PINK }}>
      <span aria-hidden className="size-1.5 rounded-full" style={{ background: PINK }} />
      {children}
    </p>
  )
}

/** Live HTML version of the Veloura design system: sized to sit inside one viewport. */
export function VelouraDesignSystem() {
  return (
    <section
      aria-label="Veloura design system: typography, colour palette and UI components"
      className="overflow-hidden rounded-[22px] border border-ink/10 bg-white p-5 md:p-8"
      style={{ ...sans, minHeight: 0 }}
    >
      <div className="grid gap-6 md:grid-cols-[1.25fr_1fr] md:gap-8">
        {/* Typography */}
        <div className="flex flex-col justify-between gap-5 rounded-[18px] p-5 md:p-7" style={{ background: '#fff0f3' }}>
          <Label>Typography</Label>
          <p
            className="text-[64px] leading-none font-bold tracking-tight select-none md:text-[104px]"
            style={{ color: PINK }}
            aria-hidden
          >
            Veloura
          </p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="text-[13px] leading-6 font-medium tracking-wide text-[#1a1a1a]">
              <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#6b7280]">SF PRO</p>
              <p>ABCDEFGHIJKLMNOPQRSTUVWXYZ</p>
              <p>abcdefghijklmnopqrstuvwxyz</p>
              <p>0123456789</p>
            </div>
            <ul className="flex flex-wrap gap-2">
              {weights.map((w) => (
                <li
                  key={w.label}
                  className="rounded-full border border-[#1a1a1a]/20 bg-white px-3.5 py-1.5 text-[13px] text-[#1a1a1a]"
                  style={{ fontWeight: w.weight }}
                >
                  {w.label}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {/* Colour system */}
          <div>
            <Label>Color system</Label>
            <ul className="mt-3 grid grid-cols-3 gap-2.5">
              {colors.map((c) => (
                <li
                  key={c.name}
                  className="flex aspect-[5/4] flex-col justify-end rounded-2xl border border-black/5 p-2.5"
                  style={{ background: c.hex, color: c.text }}
                >
                  <span className="text-[12px] leading-tight font-semibold">{c.name}</span>
                  <span className="text-[11px] leading-tight uppercase opacity-80">{c.hex}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Components */}
          <div>
            <Label>Components</Label>
            <div className="mt-3 flex flex-col gap-3 rounded-[18px] bg-[#f3f4f6] p-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-[#1a1a1a] px-5 py-2.5 text-[13px] font-semibold text-white">
                  Book Appointment
                </span>
                <span className="rounded-full border border-[#1a1a1a] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#1a1a1a]">
                  Reschedule
                </span>
                <span
                  className="rounded-full px-4 py-2 text-[12px] font-semibold"
                  style={{ background: '#fff0f3', color: PINK }}
                >
                  Haircut
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-white p-3">
                <div>
                  <p className="text-[14px] leading-tight font-semibold text-[#1a1a1a]">Lumière Salon</p>
                  <p className="text-[12px] text-[#6b7280]">Centra, Hong Kong Island</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-[13px] font-semibold text-[#1a1a1a]">
                    <Star size={16} weight="fill" color="#f5b324" aria-hidden /> 4.9
                  </span>
                  <span
                    className="grid size-8 place-items-center rounded-full"
                    style={{ background: '#fff0f3', color: PINK }}
                  >
                    <Heart size={16} weight="fill" aria-hidden />
                  </span>
                </div>
              </div>
              <div className="flex gap-5 border-b border-[#1a1a1a]/10 text-[13px] font-medium text-[#6b7280]">
                <span className="pb-2">About</span>
                <span className="border-b-2 pb-2 font-semibold" style={{ borderColor: PINK, color: PINK }}>
                  Services
                </span>
                <span className="pb-2">Package</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
