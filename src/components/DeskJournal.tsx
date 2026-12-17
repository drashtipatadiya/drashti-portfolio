import { ArrowRight, FolderSimple } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import book from '../../used images/journal/book.png'
import bouquetWithLove from '../../used images/journal/bouquet-with-love.webp'
import camera from '../../used images/journal/camera.png'
import cherryBlossom from '../../used images/journal/cherry-blossom.webp'
import driedFlower from '../../used images/journal/flower-dried.png'
import headshotOffice from '../../used images/journal/headshot-office.webp'
import icedCoffee from '../../used images/journal/iced-coffee.webp'
import sunset from '../../used images/journal/sunset.jpg'
import { email, journey, mailtoHref, resumeUrl } from '../content'
import { flowerUrl, folderUrl, sparkleUrl } from './hero/doodle/sprites'
import { Draggable } from './playground/Draggable'
import { Reveal } from './Reveal'

const TORN_V =
  'M8,0 L3,10 L11,20 L4,30 L9,40 L2,50 L10,60 L5,70 L8,80 L1,90 L10,100 L4,110 L9,120 L2,130 L8,140 L3,150 L11,160 L4,170 L9,180 L2,190 L10,200 L4,210 L8,220 L1,230 L9,240 L3,250 L10,260 L4,270 L8,280 L2,290 L11,300 L5,310 L9,320 L2,330 L10,340 L4,350 L8,360 L1,370 L9,380 L3,390 L8,400'
const TORN_H =
  'M0,8 L10,3 L20,11 L30,4 L40,9 L50,2 L60,10 L70,5 L80,8 L90,1 L100,10 L110,4 L120,9 L130,2 L140,8 L150,3 L160,11 L170,4 L180,9 L190,2 L200,10 L210,4 L220,8 L230,1 L240,9 L250,3 L260,10 L270,4 L280,8 L290,2 L300,11 L310,5 L320,9 L330,2 L340,10 L350,4 L360,8 L370,1 L380,9 L390,3 L400,8'

/** A torn-paper seam — the Doodle Desk way of splitting the journal into
 * two distinct pages, like tearing one sheet into two instead of drawing
 * a flat ruled line between them. */
function TornSeam({ orientation, className }: { orientation: 'vertical' | 'horizontal'; className?: string }) {
  return orientation === 'vertical' ? (
    <svg aria-hidden viewBox="0 0 12 400" preserveAspectRatio="none" className={className}>
      <path d={`${TORN_V} L12,400 L12,0 Z`} fill="currentColor" />
    </svg>
  ) : (
    <svg aria-hidden viewBox="0 0 400 12" preserveAspectRatio="none" className={className}>
      <path d={`${TORN_H} L400,12 L0,12 Z`} fill="currentColor" />
    </svg>
  )
}

/** A real desk "journal" spread — an open notebook page with the
 * established Doodle Desk motifs (dot-grid paper, cobalt/tomato pills,
 * pixel sprites, Figma-style callouts) carrying real content: journey,
 * contact, and a couple of scattered project "files". Always rendered
 * open (no closed-book cover to click through). */
export function DeskJournal() {
  return (
    <section className="px-6 py-20 md:px-10 md:py-28">
      <Reveal>
        <div className="relative mx-auto max-w-[1100px]">
          <div
            className="relative grid grid-cols-1 gap-10 overflow-hidden rounded-lg border border-doodle-ink/10 bg-doodle-paper px-7 py-10 shadow-[0_14px_18px_rgba(31,39,68,0.16)] md:grid-cols-2 md:gap-0 md:px-12 md:py-16 md:min-h-[640px]"
            style={{
              backgroundImage:
                'radial-gradient(color-mix(in srgb, var(--color-doodle-ink) 10%, transparent) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
          >
            <TornSeam
              orientation="vertical"
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 hidden h-full w-3 -translate-x-1/2 text-doodle-ink/15 md:block"
            />

            {/* left page: who, what, when */}
            <div className="relative md:pr-12">
              <p className="-rotate-2 font-doodle-script text-[40px] leading-none text-doodle-ink">
                Drashti Patadiya
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-doodle-cobalt-pale px-3 py-1.5 font-doodle-sans text-[13px] font-medium text-doodle-cobalt-dark">
                  Product Designer
                </span>
              </div>

              <ul className="mt-7 space-y-3">
                {journey.map((j) => (
                  <li key={`${j.company}-${j.period}`} className="flex items-baseline gap-3">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-doodle-cobalt" />
                    <span className="font-doodle-sans text-[14px] text-doodle-ink">
                      {j.role} <span className="text-doodle-muted">· {j.company}</span>
                    </span>
                    <span className="ml-auto shrink-0 pl-2 font-doodle-sans text-[12px] whitespace-nowrap text-doodle-muted">
                      {j.period}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="relative mt-8 max-w-[280px] rotate-[-1deg] rounded-sm bg-doodle-butter/40 px-4 py-3 shadow-[0_6px_16px_-8px_rgba(20,20,20,0.3)]">
                <img
                  src={flowerUrl(5)}
                  alt=""
                  className="absolute -top-3 -right-3 h-7 w-7"
                  style={{ imageRendering: 'pixelated' }}
                />
                <p className="font-doodle-pixel text-[9px] tracking-[0.1em] text-doodle-ink/60 uppercase">
                  Today
                </p>
                <p className="mt-1.5 font-doodle-sans text-[13px] leading-snug text-doodle-ink/80">
                  Good design disappears — you only notice it when it&rsquo;s missing.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
                <a
                  href={mailtoHref}
                  className="font-doodle-sans text-[13px] text-doodle-ink underline decoration-doodle-ink/30 underline-offset-4 transition-colors hover:text-doodle-cobalt"
                >
                  {email}
                </a>
                <a
                  href={resumeUrl}
                  className="font-doodle-sans text-[13px] text-doodle-ink underline decoration-doodle-ink/30 underline-offset-4 transition-colors hover:text-doodle-cobalt"
                >
                  resume ↗
                </a>
              </div>

              <p className="mt-8 -rotate-2 font-doodle-script text-[20px] text-doodle-cobalt">
                sketch first, polish later ↝
              </p>

              <Link
                to="/about"
                className="mt-7 inline-flex items-center gap-1.5 border-b-2 border-doodle-ink pb-0.5 font-doodle-sans text-[14px] font-medium text-doodle-ink transition-opacity hover:opacity-60"
              >
                Read my full story
                <ArrowRight size={14} />
              </Link>

              <Draggable
                x={0}
                y={0}
                rotateDeg={-8}
                label="bouquet, with love"
                className="hidden md:block"
                style={{ top: 'auto', bottom: '0.5rem', left: 0 }}
              >
                <img src={bouquetWithLove} alt="" className="w-20 opacity-90 drop-shadow-[2px_6px_10px_rgba(20,20,20,0.18)]" />
              </Draggable>
            </div>

            {/* right page: scattered real files — pick them up and move
                them around, like papers on a real desk */}
            {/* right page: a desk collage. positions and sizes are taken
                straight from the reference composite, as percentages of a
                2489x3278 canvas, so the arrangement holds at any width */}
            <div className="relative mt-10 aspect-[2489/3278] w-full self-start md:mt-0">
              <TornSeam
                orientation="horizontal"
                className="pointer-events-none absolute -top-10 right-0 left-0 block h-3 w-full text-doodle-ink/15 md:hidden"
              />

              <Draggable x={0} y={0} label="sunset.jpg" style={{ left: '22.86%', top: '4.93%', width: '15.79%' }}>
                <img
                  src={sunset}
                  alt=""
                  className="block w-full shadow-[0_10px_22px_-14px_rgba(20,20,20,0.45)]"
                />
              </Draggable>

              <Draggable x={0} y={0} label="camera.png" style={{ left: '65.66%', top: '3.40%', width: '29.44%' }}>
                <img src={camera} alt="" className="block w-full" />
              </Draggable>

              <Draggable
                x={0}
                y={0}
                label="photo.jpg"
                style={{ left: '30.74%', top: '30.45%', width: '36.44%' }}
              >
                <span
                  className="block bg-doodle-paper shadow-[0_16px_30px_-20px_rgba(20,20,20,0.45)]"
                  style={{ padding: '5.62% 5.62% 16.98%' }}
                >
                  <img
                    src={headshotOffice}
                    alt="Drashti Patadiya"
                    className="block w-full object-cover"
                    style={{ aspectRatio: '805 / 936' }}
                  />
                </span>
              </Draggable>

              <Draggable
                x={0}
                y={0}
                label="Case Studies folder"
                style={{ left: '7.67%', top: '36.28%', width: '13.70%' }}
              >
                <img src={folderUrl(5)} alt="" className="block w-full" style={{ imageRendering: 'pixelated' }} />
                <span className="absolute top-full left-1/2 mt-2 -translate-x-1/2 font-doodle-sans text-[11px] whitespace-nowrap text-doodle-muted">
                  Case Studies
                </span>
              </Draggable>

              <Draggable x={0} y={0} label="sparkle" style={{ left: '88.75%', top: '43.53%', width: '7.71%' }}>
                <img src={sparkleUrl(6)} alt="" className="block w-full" style={{ imageRendering: 'pixelated' }} />
              </Draggable>

              <Draggable x={0} y={0} label="cherry blossom" style={{ left: '67.38%', top: '50.56%', width: '21.53%' }}>
                <img src={cherryBlossom} alt="" className="block w-full" />
              </Draggable>

              <Draggable
                x={0}
                y={0}
                rotateDeg={10.2}
                label="pressed flowers"
                style={{ left: '0.52%', top: '53.04%', width: '25.43%' }}
              >
                <img src={driedFlower} alt="" className="block w-full" />
              </Draggable>

              <Draggable
                x={0}
                y={0}
                label="resume.pdf"
                style={{ left: '48.37%', top: '71.72%', width: '12.45%' }}
              >
                <span className="flex aspect-square w-full items-center justify-center rounded-xl border border-doodle-ink/12 bg-doodle-cream text-doodle-ink/55">
                  <FolderSimple size="42%" weight="regular" />
                </span>
                <span className="absolute top-full left-1/2 mt-3 -translate-x-1/2 font-doodle-sans text-[11px] whitespace-nowrap text-doodle-muted">
                  resume.pdf
                </span>
              </Draggable>

              <Draggable x={0} y={0} label="journal.md" style={{ left: '4.34%', top: '70.06%', width: '29.53%' }}>
                <img src={book} alt="" className="block w-full" />
              </Draggable>

              <Draggable x={0} y={0} label="coffee.png" style={{ left: '75.55%', top: '75.56%', width: '13.32%' }}>
                <img src={icedCoffee} alt="" className="block w-full" />
              </Draggable>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
