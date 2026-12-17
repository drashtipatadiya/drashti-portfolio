import { useEffect, useRef, useState } from 'react'
import { blip } from '../hero/doodle/audio'
import { catUrl, coinUrl, flowerUrl, plantUrl } from '../hero/doodle/sprites'
import { PixelSun, ScrollLayer } from './scenery'
import { FAR_HILLS, GROUND_LAYER, NEAR_HILLS } from './sceneryTiles'

const POOL_SIZE = 5
// The runner is drawn at the same size as the pet that patrols above it.
// Obstacles, hitbox, jump arc and speed are scaled together so a bigger
// character doesn't make the course unwinnable (apex ~150px, ~0.65s airtime).
const GRAVITY = 2840
const JUMP_SPEED = 923
const BASE_SPEED = 300
const MAX_SPEED = 640
const CHAR_WIDTH = 72
const CHAR_HEIGHT = 62
// the sprite has air around the body; forgive that in collisions
const HIT_INSET_X = 14
const HIT_INSET_BOTTOM = 4
const HIT_INSET_TOP = 8
const BEST_KEY = 'doodle-runner-best'

type ObstacleType = 'hazard-plant' | 'hazard-flower' | 'coin'

type ObstacleState = {
  active: boolean
  x: number
  type: ObstacleType
  width: number
  height: number
  groundOffset: number
}

function freshPool(): ObstacleState[] {
  return Array.from({ length: POOL_SIZE }, () => ({
    active: false,
    x: 0,
    type: 'hazard-plant',
    width: 28,
    height: 40,
    groundOffset: 0,
  }))
}

type GameState = 'idle' | 'running' | 'over'

/** Slide a layer left by `distance`, wrapping at one tile, on whole pixels. */
function shift(el: HTMLDivElement | null, distance: number, tileWidth: number) {
  if (el) el.style.transform = `translate3d(${-Math.round(distance % tileWidth)}px, 0, 0)`
}

// how far each layer scrolls relative to the ground (1 = same speed as obstacles)
const PARALLAX_FAR = 0.06
const PARALLAX_NEAR = 0.18
// the sun sinks this many px per point scored, down to SUN_MAX_DROP
const SUN_DROP_PER_POINT = 0.35
const SUN_MAX_DROP = 120

export function RunnerGame() {
  const containerRef = useRef<HTMLDivElement>(null)
  const characterRef = useRef<HTMLImageElement>(null)
  const obstacleRefs = useRef<(HTMLImageElement | null)[]>([])
  const scoreElRef = useRef<HTMLSpanElement>(null)
  const sunRef = useRef<HTMLDivElement>(null)
  const farRef = useRef<HTMLDivElement>(null)
  const nearRef = useRef<HTMLDivElement>(null)
  const groundRef = useRef<HTMLDivElement>(null)

  const [gameState, setGameState] = useState<GameState>('idle')
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(() => {
    if (typeof window === 'undefined') return 0
    return Number(window.localStorage.getItem(BEST_KEY) ?? 0)
  })

  const stateRef = useRef<GameState>('idle')
  const yRef = useRef(0)
  const vyRef = useRef(0)
  const speedRef = useRef(BASE_SPEED)
  const distanceRef = useRef(0)
  const scoreRef = useRef(0)
  const spawnTimerRef = useRef(1.1)
  const obstaclesRef = useRef<ObstacleState[]>(freshPool())
  const walkFrameRef = useRef<'A' | 'B'>('A')
  const walkedRef = useRef(0)
  const pausedRef = useRef(false)
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number | null>(null)

  useEffect(() => {
    stateRef.current = gameState
  }, [gameState])

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => {
      pausedRef.current = !entry.isIntersecting
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    function onVisibility() {
      if (document.hidden) pausedRef.current = true
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  function jump() {
    if (stateRef.current !== 'running') return
    if (yRef.current === 0) {
      vyRef.current = JUMP_SPEED
      blip([660, 880], { type: 'square', length: 0.06, volume: 0.025 })
    }
  }

  /** Scroll the parallax layers and sink the sun for the current run. */
  function scrollScenery(distance: number, score: number) {
    shift(farRef.current, distance * PARALLAX_FAR, FAR_HILLS.tileWidth)
    shift(nearRef.current, distance * PARALLAX_NEAR, NEAR_HILLS.tileWidth)
    shift(groundRef.current, distance, GROUND_LAYER.tileWidth)
    if (sunRef.current) {
      sunRef.current.style.transform = `translateY(${Math.min(score * SUN_DROP_PER_POINT, SUN_MAX_DROP)}px)`
    }
  }

  function startGame() {
    yRef.current = 0
    vyRef.current = 0
    speedRef.current = BASE_SPEED
    distanceRef.current = 0
    scoreRef.current = 0
    spawnTimerRef.current = 1.1
    obstaclesRef.current = freshPool()
    obstacleRefs.current.forEach((node) => {
      if (node) node.style.display = 'none'
    })
    scrollScenery(0, 0)
    lastTimeRef.current = null
    setScore(0)
    setGameState('running')
    stateRef.current = 'running'
  }

  function endGame() {
    setGameState('over')
    stateRef.current = 'over'
    blip([392, 330, 262], { type: 'sawtooth', length: 0.1, volume: 0.03 })
    setBest((prevBest) => {
      const finalScore = scoreRef.current
      if (finalScore > prevBest) {
        window.localStorage.setItem(BEST_KEY, String(finalScore))
        return finalScore
      }
      return prevBest
    })
  }

  useEffect(() => {
    function loop(time: number) {
      rafRef.current = requestAnimationFrame(loop)
      if (pausedRef.current || stateRef.current !== 'running') {
        lastTimeRef.current = null
        return
      }
      if (lastTimeRef.current === null) {
        lastTimeRef.current = time
        return
      }
      const dt = Math.min((time - lastTimeRef.current) / 1000, 0.05)
      lastTimeRef.current = time
      const container = containerRef.current
      const width = container?.clientWidth ?? 600

      vyRef.current -= GRAVITY * dt
      yRef.current += vyRef.current * dt
      if (yRef.current < 0) {
        yRef.current = 0
        vyRef.current = 0
      }

      speedRef.current = Math.min(BASE_SPEED + scoreRef.current * 2, MAX_SPEED)
      distanceRef.current += speedRef.current * dt
      scrollScenery(distanceRef.current, scoreRef.current)

      if (yRef.current === 0) {
        walkedRef.current += speedRef.current * dt
        if (walkedRef.current > 20) {
          walkedRef.current = 0
          walkFrameRef.current = walkFrameRef.current === 'A' ? 'B' : 'A'
          if (characterRef.current) characterRef.current.src = catUrl(5, walkFrameRef.current)
        }
      }
      if (characterRef.current) {
        characterRef.current.style.transform = `translateX(-50%) translateY(${-yRef.current}px)`
      }

      spawnTimerRef.current -= dt
      if (spawnTimerRef.current <= 0) {
        const slotIndex = obstaclesRef.current.findIndex((o) => !o.active)
        if (slotIndex !== -1) {
          const slot = obstaclesRef.current[slotIndex]
          const roll = Math.random()
          if (roll < 0.25) {
            slot.type = 'coin'
            slot.width = 32
            slot.height = 32
            slot.groundOffset = 82
          } else if (roll < 0.62) {
            slot.type = 'hazard-plant'
            slot.width = 44
            slot.height = 70
            slot.groundOffset = 0
          } else {
            slot.type = 'hazard-flower'
            slot.width = 36
            slot.height = 44
            slot.groundOffset = 0
          }
          slot.active = true
          slot.x = width + 20
          const node = obstacleRefs.current[slotIndex]
          if (node) {
            node.src = obstacleSprite(slot.type)
            node.style.width = `${slot.width}px`
            node.style.height = `${slot.height}px`
            node.style.display = 'block'
          }
        }
        spawnTimerRef.current = 0.9 + Math.random() * 0.9
      }

      let scoreDirty = false
      obstaclesRef.current.forEach((o, i) => {
        if (!o.active) return
        o.x -= speedRef.current * dt
        const node = obstacleRefs.current[i]
        if (node) {
          node.style.transform = `translateX(${o.x}px) translateY(${-o.groundOffset}px)`
        }
        if (o.x < -60) {
          o.active = false
          if (node) node.style.display = 'none'
          return
        }

        // Heights measured upward from the shared ground baseline (0 = feet on the ground).
        const charLeft = width / 2 - CHAR_WIDTH / 2 + HIT_INSET_X
        const charRight = width / 2 + CHAR_WIDTH / 2 - HIT_INSET_X
        const charBottomH = yRef.current + HIT_INSET_BOTTOM
        const charTopH = yRef.current + CHAR_HEIGHT - HIT_INSET_TOP
        const obLeft = o.x + 4
        const obRight = o.x + o.width - 4
        const obBottomH = o.groundOffset
        const obTopH = o.groundOffset + o.height
        const overlapX = charRight > obLeft && charLeft < obRight
        const overlapY = charTopH > obBottomH && charBottomH < obTopH

        if (overlapX && overlapY) {
          if (o.type === 'coin') {
            o.active = false
            if (node) node.style.display = 'none'
            scoreRef.current += 5
            scoreDirty = true
            blip([880, 1175], { type: 'square', length: 0.05, volume: 0.02 })
          } else {
            endGame()
          }
        }
      })

      const distanceScore = Math.floor(distanceRef.current / 16)
      if (distanceScore > scoreRef.current) {
        scoreRef.current = distanceScore
        scoreDirty = true
      }
      if (scoreDirty && scoreElRef.current) {
        scoreElRef.current.textContent = String(scoreRef.current)
        setScore(scoreRef.current)
      }
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.code !== 'Space' && e.code !== 'ArrowUp') return
      if (stateRef.current !== 'running') return
      e.preventDefault()
      jump()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function handlePress() {
    if (stateRef.current === 'running') jump()
  }

  function obstacleSprite(type: ObstacleType) {
    if (type === 'coin') return coinUrl()
    if (type === 'hazard-flower') return flowerUrl()
    return plantUrl()
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Doodle runner mini-game: jump the pixel cat over obstacles"
      onMouseDown={handlePress}
      onTouchStart={handlePress}
      className="relative h-[270px] w-full touch-manipulation overflow-hidden select-none md:h-[290px]"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div ref={sunRef} className="absolute right-[8%] bottom-[76px] max-md:origin-bottom max-md:scale-75">
          <PixelSun />
        </div>
        <ScrollLayer ref={farRef} layer={FAR_HILLS} bottom={40} />
        <ScrollLayer ref={nearRef} layer={NEAR_HILLS} bottom={40} />
        <ScrollLayer ref={groundRef} layer={GROUND_LAYER} bottom={0} />
      </div>

      <div className="absolute right-4 top-3 z-10 rounded-full bg-doodle-ink px-3 py-1 font-doodle-pixel text-[10px] text-doodle-paper">
        score: <span ref={scoreElRef}>{score}</span>
      </div>

      <img
        ref={characterRef}
        src={catUrl()}
        alt=""
        className="absolute bottom-10"
        style={{
          left: '50%',
          width: CHAR_WIDTH,
          height: CHAR_HEIGHT,
          transform: 'translateX(-50%)',
          imageRendering: 'pixelated',
        }}
      />

      {Array.from({ length: POOL_SIZE }).map((_, i) => (
        <img
          key={i}
          ref={(el) => {
            obstacleRefs.current[i] = el
          }}
          alt=""
          src={plantUrl()}
          className="absolute bottom-10"
          style={{
            left: 0,
            width: 28,
            height: 40,
            display: 'none',
            imageRendering: 'pixelated',
          }}
        />
      ))}

      {gameState !== 'running' && (
        <div className="absolute inset-x-0 top-5 z-10 flex flex-col items-center gap-2">
          {gameState === 'over' && (
            <p className="font-doodle-pixel text-[11px] text-doodle-ink">
              score {score} &middot; best {best}
            </p>
          )}
          <button
            type="button"
            onClick={startGame}
            className="rounded-full bg-doodle-ink px-5 py-2 font-doodle-sans text-[13px] font-semibold text-doodle-paper transition-opacity hover:opacity-80"
          >
            {gameState === 'over' ? 'Restart' : '▶ Play'}
          </button>
          {gameState === 'idle' && (
            <p className="font-doodle-sans text-[11px] text-doodle-ink/70">space / tap to jump</p>
          )}
        </div>
      )}
    </div>
  )
}
