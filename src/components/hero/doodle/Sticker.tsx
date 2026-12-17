import { useEffect, useRef, useState } from 'react'
import { blip } from './audio'

/** A Figma-style hover/focus selection box: cobalt outline, four corner
 * handles, a file-name label tag and a live size badge — echoes the
 * FigmaFrame motif used elsewhere on the site, in the hero's cobalt accent. */
function SelectionBox({ label, width, height }: { label: string; width: number; height: number }) {
  return (
    <div className="pointer-events-none absolute -inset-2 z-30" aria-hidden>
      <div className="absolute inset-0 border border-doodle-cobalt" />
      {[
        'top-0 left-0 -translate-x-1/2 -translate-y-1/2',
        'top-0 right-0 translate-x-1/2 -translate-y-1/2',
        'bottom-0 left-0 -translate-x-1/2 translate-y-1/2',
        'bottom-0 right-0 translate-x-1/2 translate-y-1/2',
      ].map((pos) => (
        <span key={pos} className={`absolute h-1.5 w-1.5 border border-doodle-cobalt bg-white ${pos}`} />
      ))}
      <span className="absolute -top-6 left-0 bg-doodle-cobalt px-1.5 py-0.5 font-doodle-sans text-[10px] font-semibold whitespace-nowrap text-white">
        {label}
      </span>
      <span className="absolute -bottom-6 left-0 bg-doodle-cobalt px-1.5 py-0.5 font-doodle-sans text-[10px] font-semibold whitespace-nowrap text-white">
        {Math.round(width)} × {Math.round(height)}
      </span>
    </div>
  )
}

export function Sticker({
  label,
  xPct,
  yPct,
  width,
  height,
  getBounds,
  onActivate,
  children,
  rotateDeg = 0,
}: {
  label: string
  xPct: number
  yPct: number
  width: number
  height: number
  getBounds: () => { width: number; height: number }
  onActivate?: () => void
  children: React.ReactNode
  rotateDeg?: number
}) {
  const elRef = useRef<HTMLButtonElement>(null)
  const pos = useRef({ x: 0, y: 0, vx: 0, vy: 0, angle: rotateDeg })
  const dragging = useRef(false)
  const moved = useRef(false)
  const last = useRef({ x: 0, y: 0, t: 0 })
  const ready = useRef(false)
  const [hover, setHover] = useState(false)

  function applyTransform() {
    const el = elRef.current
    if (!el) return
    el.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) rotate(${pos.current.angle}deg)`
  }

  useEffect(() => {
    const bounds = getBounds()
    pos.current.x = (xPct / 100) * bounds.width - width / 2
    pos.current.y = (yPct / 100) * bounds.height - height / 2
    ready.current = true
    applyTransform()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    let raf: number
    let lastT = performance.now()
    function step(now: number) {
      const dt = Math.min((now - lastT) / (1000 / 60), 3)
      lastT = now
      if (!dragging.current && ready.current) {
        const bounds = getBounds()
        const moving = Math.abs(pos.current.vx) > 0.02 || Math.abs(pos.current.vy) > 0.02
        if (moving) {
          pos.current.x += pos.current.vx * dt
          pos.current.y += pos.current.vy * dt
          pos.current.vx *= 0.94
          pos.current.vy *= 0.94
          pos.current.angle *= 0.9

          const maxX = Math.max(0, bounds.width - width)
          const maxY = Math.max(0, bounds.height - height)
          if (pos.current.x < 0) {
            pos.current.x = 0
            pos.current.vx *= -0.55
          }
          if (pos.current.x > maxX) {
            pos.current.x = maxX
            pos.current.vx *= -0.55
          }
          if (pos.current.y < 0) {
            pos.current.y = 0
            pos.current.vy *= -0.55
          }
          if (pos.current.y > maxY) {
            pos.current.y = maxY
            pos.current.vy *= -0.55
          }
          applyTransform()
        }
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handlePointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragging.current = true
    moved.current = false
    last.current = { x: e.clientX, y: e.clientY, t: performance.now() }
    pos.current.vx = 0
    pos.current.vy = 0
  }

  function handlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!dragging.current) return
    const dx = e.clientX - last.current.x
    const dy = e.clientY - last.current.y
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved.current = true
    pos.current.x += dx
    pos.current.y += dy
    const now = performance.now()
    const dt = Math.max(now - last.current.t, 1)
    pos.current.vx = (dx / dt) * 16
    pos.current.vy = (dy / dt) * 16
    pos.current.angle = Math.max(-18, Math.min(18, pos.current.vx * 1.4))
    last.current = { x: e.clientX, y: e.clientY, t: now }
    applyTransform()
  }

  function handlePointerUp() {
    dragging.current = false
    if (moved.current) {
      blip([180], { type: 'sine', volume: 0.03, length: 0.06 })
    } else {
      onActivate?.()
      blip([440, 560], { type: 'square', volume: 0.035 })
    }
  }

  return (
    <button
      ref={elRef}
      type="button"
      aria-label={label}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className="absolute top-0 left-0 touch-none drop-shadow-[3px_3px_0_rgba(20,20,20,0.15)] select-none"
      style={{ width, height, willChange: 'transform' }}
    >
      {children}
      {hover && <SelectionBox label={label} width={width} height={height} />}
    </button>
  )
}
