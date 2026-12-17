import { useEffect, useRef, useState } from 'react'
import { blip } from './audio'
import { catUrl, dogUrl } from './sprites'

const CAT_LINES = ['meow!', 'mrrp?', 'purrrr', 'dance with me']
const DOG_LINES = ['woof!', 'arf arf', '*wags*', 'zoomies!']

function SpeechBubble({ text }: { text: string }) {
  return (
    <span
      className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 bg-doodle-paper px-2 py-1 font-doodle-pixel text-[9px] whitespace-nowrap text-doodle-ink"
      style={{
        boxShadow:
          '2px 0 0 var(--color-doodle-ink), -2px 0 0 var(--color-doodle-ink), 0 2px 0 var(--color-doodle-ink), 0 -2px 0 var(--color-doodle-ink)',
      }}
    >
      {text}
    </span>
  )
}

export function Pets({
  pileRef,
  reduce,
  showDog = true,
}: {
  pileRef: React.RefObject<HTMLDivElement | null>
  reduce: boolean
  showDog?: boolean
}) {
  const getBounds = () => {
    const el = pileRef.current
    return { width: el?.clientWidth ?? 0, height: el?.clientHeight ?? 0 }
  }
  const catRef = useRef<HTMLButtonElement>(null)
  const catImgRef = useRef<HTMLImageElement>(null)
  const dogRef = useRef<HTMLButtonElement>(null)
  const dogImgRef = useRef<HTMLImageElement>(null)
  const catPos = useRef({ x: 90, y: 0 })
  const dogPos = useRef({ x: 20, y: 0 })
  const partyRef = useRef(false)
  // two-frame walk cycle: swap each pet's feet frame every ~18px walked,
  // so its legs appear to step in time with how fast it's actually moving.
  // Each pet tracks its own distance independently.
  const catFrame = useRef<'A' | 'B'>('A')
  const walkedSinceFlip = useRef(0)
  const dogFrame = useRef<'A' | 'B'>('A')
  const dogWalkedSinceFlip = useRef(0)
  // the pair always patrols the full width of the pile, left to right and
  // back, unless a click has triggered a dance party — they never freeze
  // or lock onto the cursor, so they stay visibly walking.
  const patrolX = useRef(0)
  const patrolDir = useRef(-1)
  const patrolInit = useRef(false)
  const [party, setParty] = useState(false)
  const [catMsg, setCatMsg] = useState<string | null>(null)
  const [dogMsg, setDogMsg] = useState<string | null>(null)

  useEffect(() => {
    let raf: number
    function step() {
      const bounds = getBounds()
      if (!patrolInit.current && bounds.width > 0) {
        patrolX.current = bounds.width - 70
        patrolDir.current = -1
        patrolInit.current = true
        // snap straight to the walking line on the first real frame so
        // there's no one-time vertical slide from the initial mount position.
        catPos.current = { x: patrolX.current, y: bounds.height - 150 }
        dogPos.current = { x: patrolX.current + 54, y: bounds.height - 150 }
      }
      // the pair always keeps walking — left to right, then back — unless
      // a click-triggered dance party is in progress. This ambient patrol
      // is core to the pets' character, so it stays on even with reduced
      // motion requested (only large, non-essential motion is skipped
      // elsewhere on the site).
      const patrolling = !partyRef.current
      if (patrolling) {
        const margin = 70
        patrolX.current += patrolDir.current * 1.6
        if (patrolX.current <= margin) {
          patrolX.current = margin
          patrolDir.current = 1
        } else if (patrolX.current >= bounds.width - margin) {
          patrolX.current = bounds.width - margin
          patrolDir.current = -1
        }
      }

      const catTarget = partyRef.current
        ? { x: bounds.width / 2 - 56, y: bounds.height - 150 }
        : { x: patrolX.current, y: bounds.height - 150 }
      // the dog trails behind the cat on whichever side the cat came from:
      // moving right → dog lags to the left; moving left → dog lags to the right.
      const catMovingRight = catTarget.x >= catPos.current.x
      const dogTarget = partyRef.current
        ? { x: bounds.width / 2 + 24, y: bounds.height - 150 }
        : { x: catPos.current.x + (catMovingRight ? -54 : 54), y: bounds.height - 150 }

      const prevCatX = catPos.current.x
      const prevDogX = dogPos.current.x
      catPos.current.x += (catTarget.x - catPos.current.x) * 0.08
      catPos.current.y += (catTarget.y - catPos.current.y) * 0.08
      dogPos.current.x += (dogTarget.x - dogPos.current.x) * 0.07
      dogPos.current.y += (dogTarget.y - dogPos.current.y) * 0.07

      walkedSinceFlip.current += Math.abs(catPos.current.x - prevCatX)
      if (walkedSinceFlip.current > 18) {
        walkedSinceFlip.current = 0
        catFrame.current = catFrame.current === 'A' ? 'B' : 'A'
        if (catImgRef.current) catImgRef.current.src = catUrl(5, catFrame.current)
      }

      dogWalkedSinceFlip.current += Math.abs(dogPos.current.x - prevDogX)
      if (dogWalkedSinceFlip.current > 18) {
        dogWalkedSinceFlip.current = 0
        dogFrame.current = dogFrame.current === 'A' ? 'B' : 'A'
        if (dogImgRef.current) dogImgRef.current.src = dogUrl(5, dogFrame.current)
      }

      // during a dance party the pets face each other: cat on the left
      // facing right, dog on the right facing left. Otherwise (patrolling)
      // they face whichever way they're walking.
      const catFacing = partyRef.current ? 1 : catMovingRight ? 1 : -1
      const dogFacing = partyRef.current ? -1 : dogTarget.x >= dogPos.current.x ? 1 : -1

      // while patrolling the legs' frame-swap carries all the "walking" feel,
      // so the body stays level — no vertical bounce. The dance-party bounce
      // is a separate, deliberate pose and keeps its hop.
      if (catRef.current) {
        catRef.current.style.transform = `translate(${catPos.current.x}px, ${catPos.current.y}px) scaleX(${catFacing})`
        catRef.current.classList.toggle('animate-doodle-hop-fast', partyRef.current)
        catRef.current.classList.remove('animate-doodle-hop')
      }
      if (dogRef.current) {
        dogRef.current.style.transform = `translate(${dogPos.current.x}px, ${dogPos.current.y}px) scaleX(${dogFacing})`
        dogRef.current.classList.toggle('animate-doodle-hop-fast', partyRef.current)
        dogRef.current.classList.remove('animate-doodle-hop')
      }

      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])

  function startParty() {
    partyRef.current = true
    setParty(true)
    blip([523, 659, 784, 659, 587, 698, 880, 698], { type: 'square', length: 0.12, volume: 0.03 })
    window.setTimeout(() => {
      partyRef.current = false
      setParty(false)
    }, 4000)
  }

  function clickCat() {
    setCatMsg(CAT_LINES[Math.floor(Math.random() * CAT_LINES.length)])
    blip([587, 784], { type: 'triangle' })
    startParty()
    window.setTimeout(() => setCatMsg(null), 1800)
  }

  function clickDog() {
    setDogMsg(DOG_LINES[Math.floor(Math.random() * DOG_LINES.length)])
    blip([392, 523], { type: 'square' })
    startParty()
    window.setTimeout(() => setDogMsg(null), 1800)
  }

  return (
    <>
      <button
        ref={catRef}
        type="button"
        onClick={clickCat}
        aria-label="Pixel cat. Click for a dance party"
        className="absolute top-0 left-0 touch-none"
        style={{ width: 72, height: 62 }}
      >
        <img
          ref={catImgRef}
          src={catUrl()}
          alt=""
          className="h-full w-full"
          style={{ imageRendering: 'pixelated' }}
        />
        {catMsg && <SpeechBubble text={catMsg} />}
      </button>
      {showDog && (
        <button
          ref={dogRef}
          type="button"
          onClick={clickDog}
          aria-label="Pixel dog. Click for a dance party"
          className="absolute top-0 left-0 touch-none"
          style={{ width: 78, height: 58 }}
        >
          <img
            ref={dogImgRef}
            src={dogUrl()}
            alt=""
            className="h-full w-full"
            style={{ imageRendering: 'pixelated' }}
          />
          {dogMsg && <SpeechBubble text={dogMsg} />}
        </button>
      )}
      {party && (
        <span className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 font-doodle-pixel text-[11px] text-doodle-cobalt">
          Dance party! 🎶
        </span>
      )}
    </>
  )
}
