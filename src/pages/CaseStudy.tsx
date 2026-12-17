import { ArrowRight } from '@phosphor-icons/react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { projects } from '../content'
import { Reveal } from '../components/Reveal'
import { VelouraDesignSystem } from '../components/VelouraDesignSystem'

export function CaseStudy() {
  const { slug } = useParams()
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]

  if (!project) return <Navigate to="/works" replace />
  const next = projects[(index + 1) % projects.length]

  return (
    <article key={slug} className="px-6 pt-28 pb-24 md:px-10 md:pt-36 md:pb-32">
      <div className="mx-auto max-w-[1100px]">
        <Reveal>
          <img
            src={project.cover}
            alt={project.coverAlt}
            className="mx-auto block h-auto max-h-[calc(100svh-9rem)] w-auto max-w-full rounded-[22px] object-contain"
          />
          <h1 className="mt-10 font-display text-[32px] font-medium tracking-tight md:text-[44px]">
            {project.name}
          </h1>
          <span className="mt-4 inline-flex items-center rounded-full bg-paper-dim px-4 py-2 text-[13px] font-medium text-ink/70">
            {project.category}
          </span>
        </Reveal>

        {project.problemStatement && (
          <Reveal delay={0.05} className="mt-16 max-w-[70ch]">
            <h2 className="font-display text-[22px] font-medium">Problem Statement</h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink/65">
              {project.problemStatement}
            </p>
          </Reveal>
        )}

        {project.outcome && (
          <Reveal delay={0.1} className="mt-12 max-w-[70ch]">
            <h2 className="font-display text-[22px] font-medium">Outcome</h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink/65">{project.outcome}</p>
          </Reveal>
        )}

        <div className="mt-16 grid grid-cols-1 gap-x-5 gap-y-10 md:grid-cols-2">
          {project.screenshots.map((shot) => {
            if (shot.custom === 'veloura-design-system') {
              return (
                <Reveal key={shot.src} className="col-span-full">
                  <VelouraDesignSystem />
                </Reveal>
              )
            }
            const image = (
              <a href={shot.src} target="_blank" rel="noreferrer"
                aria-label={`Open ${shot.alt} at full size in a new tab`}
                className={shot.height ? 'block cursor-zoom-in overflow-hidden rounded-[18px]' : 'mx-auto block w-fit max-w-full cursor-zoom-in'}>
                <img
                  src={shot.src}
                  alt={shot.alt}
                  width={shot.width}
                  height={shot.height}
                  loading="lazy"
                  className={shot.height ? 'block h-auto w-full' : 'mx-auto block h-auto max-h-[calc(100svh-7rem)] w-auto max-w-full rounded-[18px] object-contain'}
                />
              </a>
            )
            // Tall artwork may never reach the reveal threshold on short screens.
            return shot.height ? (
              <div key={shot.src} className="col-span-full">{image}</div>
            ) : (
              <Reveal key={shot.src} className={shot.persona ? 'min-w-0' : 'col-span-full'}>
                {image}
              </Reveal>
            )
          })}
        </div>
        <nav aria-label="Case studies" className="mt-20 border-t border-ink/15 pt-8">
          <Link to={`/works/${next.slug}`} className="group flex items-center gap-5 hover:text-signal md:gap-9">
            <span className="hidden w-48 overflow-hidden rounded-xl sm:block">
              <img src={next.cover} alt="" loading="lazy" className="aspect-video w-full object-cover transition-transform group-hover:scale-105" />
            </span>
            <span className="flex-1">
              <span className="block font-mono text-xs tracking-widest uppercase">Next case study</span>
              <span className="mt-2 block font-display text-2xl md:text-4xl">{next.name}</span>
            </span>
            <ArrowRight size={36} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </nav>
      </div>
    </article>
  )
}
