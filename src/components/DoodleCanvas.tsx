import {
  Eraser,
  PaintBucket,
  Pencil,
  Rectangle,
  Trash,
} from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'

type Tool = 'draw' | 'eraser' | 'shape' | 'fill'

const swatches = ['#15161a', '#a0a3ff', '#eb6b15', '#3f7d58', '#ffffff']

function hexToRgba(hex: string): [number, number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255]
}

function floodFill(
  imageData: ImageData,
  startX: number,
  startY: number,
  fillColor: [number, number, number, number],
  tolerance = 32,
) {
  const { data, width, height } = imageData
  const startIdx = (startY * width + startX) * 4
  const target: [number, number, number, number] = [
    data[startIdx],
    data[startIdx + 1],
    data[startIdx + 2],
    data[startIdx + 3],
  ]

  if (
    Math.abs(target[0] - fillColor[0]) <= 1 &&
    Math.abs(target[1] - fillColor[1]) <= 1 &&
    Math.abs(target[2] - fillColor[2]) <= 1 &&
    Math.abs(target[3] - fillColor[3]) <= 1
  ) {
    return
  }

  const matches = (idx: number) => {
    const dr = data[idx] - target[0]
    const dg = data[idx + 1] - target[1]
    const db = data[idx + 2] - target[2]
    const da = data[idx + 3] - target[3]
    return dr * dr + dg * dg + db * db + da * da <= tolerance * tolerance * 4
  }

  const stack: [number, number][] = [[startX, startY]]
  const visited = new Uint8Array(width * height)

  while (stack.length) {
    const [x, y] = stack.pop()!
    if (x < 0 || x >= width || y < 0 || y >= height) continue
    const pixelPos = y * width + x
    if (visited[pixelPos]) continue
    const idx = pixelPos * 4
    if (!matches(idx)) continue

    visited[pixelPos] = 1
    data[idx] = fillColor[0]
    data[idx + 1] = fillColor[1]
    data[idx + 2] = fillColor[2]
    data[idx + 3] = fillColor[3]

    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
  }
}

export function DoodleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const drawingRef = useRef(false)
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)
  const shapeSnapshotRef = useRef<ImageData | null>(null)
  const shapeStartRef = useRef<{ x: number; y: number } | null>(null)

  const [tool, setTool] = useState<Tool>('draw')
  const [color, setColor] = useState(swatches[0])
  const [showSwatches, setShowSwatches] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    function setupCanvas() {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas!.getBoundingClientRect()
      canvas!.width = rect.width * dpr
      canvas!.height = rect.height * dpr
      const ctx = canvas!.getContext('2d')
      if (!ctx) return
      ctx.scale(dpr, dpr)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctxRef.current = ctx
    }

    setupCanvas()
    window.addEventListener('resize', setupCanvas)
    return () => window.removeEventListener('resize', setupCanvas)
  }, [])

  function getPos(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = canvasRef.current!.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const ctx = ctxRef.current
    const canvas = canvasRef.current
    if (!ctx || !canvas) return
    canvas.setPointerCapture(e.pointerId)
    const pos = getPos(e)

    if (tool === 'fill') {
      const dpr = window.devicePixelRatio || 1
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      floodFill(
        imageData,
        Math.round(pos.x * dpr),
        Math.round(pos.y * dpr),
        hexToRgba(color),
      )
      ctx.putImageData(imageData, 0, 0)
      return
    }

    drawingRef.current = true
    lastPointRef.current = pos

    if (tool === 'shape') {
      shapeStartRef.current = pos
      shapeSnapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
      return
    }

    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return
    const ctx = ctxRef.current
    if (!ctx) return
    const pos = getPos(e)

    if (tool === 'shape' && shapeStartRef.current && shapeSnapshotRef.current) {
      ctx.putImageData(shapeSnapshotRef.current, 0, 0)
      const start = shapeStartRef.current
      ctx.strokeStyle = color
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.rect(start.x, start.y, pos.x - start.x, pos.y - start.y)
      ctx.stroke()
      return
    }

    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
    ctx.strokeStyle = color
    ctx.lineWidth = tool === 'eraser' ? 18 : 3
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
    lastPointRef.current = pos
  }

  function handlePointerUp() {
    drawingRef.current = false
    shapeStartRef.current = null
    shapeSnapshotRef.current = null
    if (ctxRef.current) ctxRef.current.globalCompositeOperation = 'source-over'
  }

  function handleClear() {
    const ctx = ctxRef.current
    const canvas = canvasRef.current
    if (!ctx || !canvas) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  const toolButtons: { tool: Tool; label: string; icon: React.ReactNode }[] = [
    { tool: 'draw', label: 'Draw', icon: <Pencil size={18} weight="bold" /> },
    { tool: 'eraser', label: 'Eraser', icon: <Eraser size={18} weight="bold" /> },
    { tool: 'shape', label: 'Shape', icon: <Rectangle size={18} weight="bold" /> },
    { tool: 'fill', label: 'Fill', icon: <PaintBucket size={18} weight="bold" /> },
  ]

  return (
    <div className="relative h-[320px] w-full overflow-hidden rounded-[22px] border-2 border-ink/15 bg-paper-dim/60 md:h-[380px]">
      <canvas
        ref={canvasRef}
        className="h-full w-full touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />

      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-ink/10 bg-paper px-2 py-2 shadow-[0_10px_24px_-12px_rgba(20,19,17,0.35)]">
        {toolButtons.map((t) => (
          <button
            key={t.tool}
            type="button"
            aria-label={t.label}
            aria-pressed={tool === t.tool}
            onClick={() => {
              setTool(t.tool)
              setShowSwatches(false)
            }}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              tool === t.tool ? 'bg-ink text-paper' : 'text-ink/60 hover:bg-ink/5 hover:text-ink'
            }`}
          >
            {t.icon}
          </button>
        ))}

        <div className="relative">
          <button
            type="button"
            aria-label="Choose color"
            aria-pressed={showSwatches}
            onClick={() => setShowSwatches((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15"
          >
            <span
              aria-hidden
              className="h-5 w-5 rounded-full border border-ink/20"
              style={{ backgroundColor: color }}
            />
          </button>

          {showSwatches && (
            <div className="absolute bottom-full left-1/2 mb-2 flex -translate-x-1/2 gap-1.5 rounded-full border border-ink/10 bg-paper p-2 shadow-[0_10px_24px_-12px_rgba(20,19,17,0.35)]">
              {swatches.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-label={`Color ${s}`}
                  onClick={() => {
                    setColor(s)
                    setShowSwatches(false)
                  }}
                  className="h-6 w-6 rounded-full border border-ink/20"
                  style={{ backgroundColor: s }}
                />
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Clear"
          onClick={handleClear}
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink/60 transition-colors hover:bg-ink/5 hover:text-ink"
        >
          <Trash size={18} weight="bold" />
        </button>
      </div>
    </div>
  )
}
