import { CaseStudyCards } from '../components/SelectedWork'
import { Reveal } from '../components/Reveal'

export function Works() {
  return (
    <section className="px-6 pt-32 pb-24 md:px-10 md:pt-40 md:pb-32">
      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="font-hand text-[26px] text-ink/70">explore my work</p>
          <h1 className="mt-2 font-display text-[40px] leading-[1.05] font-medium tracking-tight md:text-[52px]">
            Selected Works
          </h1>
        </Reveal>

        <CaseStudyCards />
      </div>
    </section>
  )
}
