import type { SceneLayer } from './sceneryTiles'

/** Pixel sun and drifting clouds for the footer sky (tiles live in sceneryTiles.ts). */

/** Rects for a filled circle on a pixel grid, centred on (c, c). */
function circle(radius: number, cell: number, c: number, fill: string, opacity = 1) {
  let out = ''
  for (let j = -radius; j < radius; j++) {
    const half = Math.round(Math.sqrt(radius * radius - (j + 0.5) * (j + 0.5)))
    out += `<rect x="${c - half * cell}" y="${c + j * cell}" width="${half * 2 * cell}" height="${cell}"/>`
  }
  return `<g fill="${fill}" opacity="${opacity}">${out}</g>`
}

/** The sun: a pixel disc with two stepped halo rings. */
export function PixelSun({ className }: { className?: string }) {
  const cell = 8
  const size = 26 * cell
  const c = size / 2
  const svg =
    circle(13, cell, c, '#f5c542', 0.14) + circle(11, cell, c, '#f5c542', 0.28) + circle(9, cell, c, '#f7cf55')
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={className}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

const CLOUD_BIG = [
  '......XXXX......',
  '...XXXXXXXXXX...',
  '.XXXXXXXXXXXXXX.',
  'oooooooooooooooo',
]
const CLOUD_SMALL = ['...XXX...', '.XXXXXXX.', 'ooooooooo']

function PixelCloud({ rows, cell, className, style }: { rows: string[]; cell: number; className?: string; style?: React.CSSProperties }) {
  const w = rows[0].length * cell
  const h = rows.length * cell
  let rects = ''
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x]
      if (ch === '.') continue
      rects += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="${ch === 'X' ? '#ffffff' : '#dfe6ff'}"/>`
    }
  })
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      shapeRendering="crispEdges"
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: rects }}
    />
  )
}

/** Slow drifting clouds. `left` spreads them out; the negative delay staggers
 * the loop so the sky never starts empty. With reduced motion they simply sit. */
const CLOUDS = [
  { rows: CLOUD_BIG, cell: 7, top: '6%', left: '8%', duration: 110, delay: -30, opacity: 0.85 },
  { rows: CLOUD_SMALL, cell: 6, top: '14%', left: '52%', duration: 80, delay: -55, opacity: 0.8 },
  { rows: CLOUD_BIG, cell: 5, top: '24%', left: '28%', duration: 140, delay: -90, opacity: 0.75 },
  { rows: CLOUD_SMALL, cell: 7, top: '10%', left: '74%', duration: 95, delay: -10, opacity: 0.8 },
  { rows: CLOUD_BIG, cell: 6, top: '34%', left: '64%', duration: 125, delay: -70, opacity: 0.7 },
  { rows: CLOUD_SMALL, cell: 5, top: '42%', left: '14%', duration: 70, delay: -25, opacity: 0.7 },
  { rows: CLOUD_BIG, cell: 4, top: '48%', left: '42%', duration: 160, delay: -110, opacity: 0.6 },
  { rows: CLOUD_SMALL, cell: 4, top: '28%', left: '90%', duration: 60, delay: -40, opacity: 0.6 },
]

export function Clouds() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {CLOUDS.map((c, i) => (
        <PixelCloud
          key={i}
          rows={c.rows}
          cell={c.cell}
          className="animate-footer-cloud absolute"
          style={{
            top: c.top,
            left: c.left,
            opacity: c.opacity,
            animationDuration: `${c.duration}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

/** One parallax layer: an inline SVG strip wider than the stage. The game moves
 * it left with whole-pixel transforms; it wraps every `tileWidth` px. */
export function ScrollLayer({
  layer,
  bottom,
  ref,
}: {
  layer: SceneLayer
  bottom: number
  ref?: React.Ref<HTMLDivElement>
}) {
  return (
    <div
      ref={ref}
      className="absolute left-0 will-change-transform"
      style={{ bottom, width: layer.width, height: layer.height }}
    >
      <svg
        width={layer.width}
        height={layer.height}
        shapeRendering="crispEdges"
        className="block"
        dangerouslySetInnerHTML={{ __html: layer.markup }}
      />
    </div>
  )
}
