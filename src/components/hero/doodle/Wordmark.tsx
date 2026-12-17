import { useLayoutEffect, useRef, useState } from 'react'

/** "Drashti" set in the hand font (Gaegu) with a sketchy marker-wobble
 * filter, a pixel-heart dot measured precisely above the "i", and a
 * cobalt swoosh underline that draws itself — the Doodle Desk hero's
 * signature mark. Renders fully in under reduced motion. */

const NAME = 'Drashti'
const FALLBACK_SWOOSH = 'M350 108 C374 122 366 148 325 152 C250 160 120 156 20 144'
const HEART: string[] = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']

export function Wordmark({ reduce, className }: { reduce: boolean; className?: string }) {
  const [drawn, setDrawn] = useState(reduce)
  const [heartIn, setHeartIn] = useState(reduce)
  const textRef = useRef<SVGTextElement>(null)
  const [heartX, setHeartX] = useState(330)
  const [viewBoxWidth, setViewBoxWidth] = useState(420)
  const [swoosh, setSwoosh] = useState(FALLBACK_SWOOSH)

  useLayoutEffect(() => {
    function measure() {
      const el = textRef.current
      if (!el || typeof el.getSubStringLength !== 'function') return
      try {
        const widthBeforeLastChar = el.getSubStringLength(0, NAME.length - 1)
        const fullWidth = el.getSubStringLength(0, NAME.length)
        setHeartX(20 + widthBeforeLastChar + 4)
        setViewBoxWidth(Math.max(420, 20 + fullWidth + 20))
        // sweep the swoosh underline from just past the last letter back to
        // the left edge, scaled to however wide the rendered word actually is.
        const startX = 20 + fullWidth + 5
        setSwoosh(
          `M${startX} 108 C${startX + 24} 122 ${startX + 16} 148 ${startX - 25} 152 ` +
            `C${startX - 100} 160 ${startX - 230} 156 ${Math.max(20, startX - 330)} 144`,
        )
      } catch {
        // measurement unsupported — keep the fallback position
      }
    }
    measure()
    // the Gaegu webfont may still be loading on first measure, which uses
    // fallback-font metrics and throws the heart off — re-measure once it
    // (and every other pending font) has actually swapped in.
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {})
    }
  }, [])

  useLayoutEffect(() => {
    if (reduce) return
    const id = setTimeout(() => setDrawn(true), 50)
    const heartId = setTimeout(() => setHeartIn(true), 650)
    return () => {
      clearTimeout(id)
      clearTimeout(heartId)
    }
  }, [reduce])

  return (
    <svg viewBox={`0 0 ${viewBoxWidth} 170`} className={className} role="img" aria-label={NAME} fill="none">
      <filter id="doodle-marker">
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves={2} seed={7} result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale={2} />
      </filter>

      <text
        ref={textRef}
        x="20"
        y="128"
        filter="url(#doodle-marker)"
        fill="var(--color-doodle-ink)"
        style={{
          font: '700 135px var(--font-doodle-script)',
          opacity: drawn ? 1 : 0,
          transform: drawn ? 'translateY(0)' : 'translateY(10px)',
          transition: reduce ? 'none' : 'opacity 0.5s ease-out, transform 0.5s ease-out',
        }}
      >
        {NAME}
      </text>

      <path
        d={swoosh}
        stroke="var(--color-doodle-cobalt)"
        strokeWidth={3.6}
        strokeLinecap="round"
        pathLength={1}
        style={{
          strokeDasharray: 1,
          strokeDashoffset: drawn ? 0 : 1,
          transition: reduce ? 'none' : 'stroke-dashoffset 0.6s cubic-bezier(0.5,0,0.3,1) 0.3s',
        }}
      />

      <g
        transform={`translate(${heartX} 38)`}
        style={{
          transformOrigin: '12px 10px',
          transform: heartIn ? undefined : 'scale(0)',
          opacity: heartIn ? 1 : 0,
          transition: reduce ? 'none' : 'transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s',
        }}
      >
        {HEART.map((row, y) =>
          row.split('').map((ch, x) =>
            ch === 'X' ? (
              <rect
                key={`${x}-${y}`}
                x={x * 3.4}
                y={y * 3.4}
                width={3.6}
                height={3.6}
                fill="var(--color-doodle-tomato)"
              />
            ) : null,
          ),
        )}
      </g>
    </svg>
  )
}
