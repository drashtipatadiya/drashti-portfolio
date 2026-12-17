import { useEffect, useRef } from 'react'

let topZ = 10

/** A free-draggable item on the Playground canvas: pick it up anywhere,
 * drop it anywhere, and it comes to the front while held — no physics,
 * just direct 1:1 pointer tracking. A short press (<5px of movement) is
 * treated as a click via `onActivate` rather than a drag, same distinction
 * the Hero's sticker drag already makes. */
export function Draggable({
  x,
  y,
  rotateDeg = 0,
  onActivate,
  label,
  className,
  style,
  children,
}: {
  x: number
  y: number
  rotateDeg?: number
  onActivate?: () => void
  label: string
  className?: string
  style?: React.CSSProperties
  children: React.ReactNode
}) {
  const elRef = useRef<HTMLButtonElement>(null)
  const pos = useRef({ x, y })
  const dragging = useRef(false)
  const moved = useRef(false)
  const last = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const el = elRef.current
    if (el) el.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) rotate(${rotateDeg}deg)`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handlePointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    dragging.current = true
    moved.current = false
    last.current = { x: e.clientX, y: e.clientY }
    topZ += 1
    if (elRef.current) elRef.current.style.zIndex = String(topZ)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!dragging.current) return
    const dx = e.clientX - last.current.x
    const dy = e.clientY - last.current.y
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved.current = true
    pos.current.x += dx
    pos.current.y += dy
    last.current = { x: e.clientX, y: e.clientY }
    const el = elRef.current
    if (el) el.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) rotate(${rotateDeg}deg)`
  }

  function handlePointerUp() {
    dragging.current = false
    if (!moved.current) onActivate?.()
  }

  return (
    <button
      ref={elRef}
      type="button"
      aria-label={label}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={`absolute top-0 left-0 touch-none cursor-grab select-none active:cursor-grabbing ${className ?? ''}`}
      style={{ willChange: 'transform', ...style }}
    >
      {children}
    </button>
  )
}
