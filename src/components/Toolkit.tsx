import { AboutHeading } from './AboutHeading'
import { FramerLogo, OpenAiLogo, ReplitLogo, Toolbox } from '@phosphor-icons/react'
import claude from '../../used images/brand and logos/Claude logo.webp'
import figma from '../../used images/brand and logos/figma logo 1 (1).png'
import { Reveal } from './Reveal'

const tools = [
  { name: 'Figma', icon: <img src={figma} alt="" className="size-full scale-[1.85] object-contain" /> },
  { name: 'Framer', icon: <FramerLogo weight="fill" className="size-full text-black" /> },
  { name: 'Photoshop', letters: 'Ps', color: 'bg-[#001e36] text-[#31a8ff]' },
  { name: 'Illustrator', letters: 'Ai', color: 'bg-[#330000] text-[#ff9a00]' },
  { name: 'Adobe XD', letters: 'Xd', color: 'bg-[#470137] text-[#ff61f6]' },
  { name: 'Claude', icon: <img src={claude} alt="" className="size-full rounded-[22%] object-contain" /> },
  { name: 'ChatGPT', icon: <OpenAiLogo className="size-full rounded-[22%] bg-[#69a294] p-[7%] text-white" /> },
  { name: 'Replit', icon: <ReplitLogo weight="fill" className="size-full text-[#f26207]" /> },
  { name: 'HTML', letters: '5', color: 'bg-[#e34f26] text-white' },
  { name: 'CSS', letters: '3', color: 'bg-[#1572b6] text-white' },
]

export function Toolkit() {
  return (
    <section aria-labelledby="toolkit-title" className="mx-auto max-w-[1040px] px-6 pb-24 md:px-10 md:pb-32">
      <Reveal>
        <div className="border-y border-ink/15 py-10 sm:py-12">
          <AboutHeading id="toolkit-title" icon={Toolbox}>My Toolkit</AboutHeading>
          <ul className="mt-8 grid grid-cols-5 gap-x-2 gap-y-8 sm:gap-x-4 md:grid-cols-10 md:gap-x-3">
            {tools.map(({ name, icon, letters, color }) => (
              <li key={name} tabIndex={0} className="group relative grid aspect-square place-items-center rounded-[22%] border border-ink/10 bg-white shadow-[0_2px_5px_#15161a0a] transition-transform hover:-translate-y-1.5 focus-visible:-translate-y-1.5">
                <span aria-hidden className="grid size-[60%] overflow-hidden place-items-center [container-type:inline-size]">
                  {icon ?? (
                    <span className={`grid size-full place-items-center rounded-[22%] font-[Arial] text-[55cqw] leading-none font-bold tracking-tight ${color} ${letters === '5' || letters === '3' ? '[clip-path:polygon(4%_0,96%_0,87%_90%,50%_100%,13%_90%)]' : ''}`}>
                      {letters}
                    </span>
                  )}
                </span>
                <span className="absolute top-full mt-1 whitespace-nowrap rounded bg-white/90 text-[9px] min-[400px]:text-[10px] font-medium sm:text-xs [@media(hover:hover)]:rounded-md [@media(hover:hover)]:bg-ink [@media(hover:hover)]:px-2 [@media(hover:hover)]:py-1 [@media(hover:hover)]:text-white [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}
