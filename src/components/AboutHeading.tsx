import type { Icon } from '@phosphor-icons/react'

export function AboutHeading({ id, icon: SymbolIcon, children }: { id: string; icon: Icon; children: string }) {
  return (
    <h2 id={id} className="flex items-center gap-3 font-display text-[30px] leading-tight font-medium tracking-tight text-doodle-ink md:text-[36px]">
      <SymbolIcon aria-hidden weight="duotone" className="size-[0.9em] text-signal" />
      {children}
    </h2>
  )
}
