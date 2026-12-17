/**
 * Pixel-art scenery data for the footer: a sunset meadow the runner crosses.
 * Everything is generated from code (no image files) so it stays crisp at any
 * size and shares the site's palette.
 *
 * Hills and ground are drawn as real inline-SVG geometry (not CSS background
 * images): tiled background images show a faint seam row at their edge when the
 * page sits on a fractional pixel, which smooth scrolling and display scaling
 * both cause. Each layer repeats its tile enough times to cover the widest
 * footer, and the game scrolls it with whole-pixel transforms for parallax.
 */

export const SKY_GRADIENT = 'linear-gradient(to bottom, rgba(233,237,253,0) 0%, rgba(233,237,253,0.55) 22%, #e9edfd 55%, #d3dbff 100%)'

const GROUND = '#3f7d58' // = --color-doodle-sage, so the soil strip below matches
const GRASS_LIGHT = '#5fa37a'
const SOIL_DARK = '#2f6347'

/** Widest screen the full-bleed footer is built to cover (4K). */
const MAX_WIDTH = 3840

export type SceneLayer = {
  /** Inner SVG markup: the tile repeated `copies` times. */
  markup: string
  /** Width of one repeat; scrolling wraps at this distance. */
  tileWidth: number
  /** Total width of the markup. */
  width: number
  height: number
}

/** Repeat a tile enough times to cover the footer at any scroll offset. */
function repeatTile(tile: string, tileWidth: number, height: number): SceneLayer {
  const copies = Math.ceil(MAX_WIDTH / tileWidth) + 1
  let markup = ''
  for (let i = 0; i < copies; i++) markup += `<g transform="translate(${i * tileWidth} 0)">${tile}</g>`
  return { markup, tileWidth, width: copies * tileWidth, height }
}

type Wave = [amplitude: number, harmonic: number, phase: number]

/** A blocky hill silhouette. Harmonics are whole numbers of periods across the
 * tile, so the left and right edges meet and the tile repeats without a seam. */
function hills(width: number, height: number, block: number, base: number, waves: Wave[], fill: string) {
  const cols = width / block
  let rects = ''
  for (let i = 0; i < cols; i++) {
    let y = base
    for (const [amp, k, phase] of waves) y += amp * Math.sin((2 * Math.PI * k * i) / cols + phase)
    const top = Math.max(0, Math.round(y / block) * block)
    rects += `<rect x="${i * block}" y="${top}" width="${block}" height="${height - top}"/>`
  }
  return repeatTile(`<g fill="${fill}">${rects}</g>`, width, height)
}

export const FAR_HILLS = hills(1200, 150, 12, 60, [[24, 1, 0.4], [13, 2, 1.9], [6, 5, 0.7]], '#b9c6f5')

export const NEAR_HILLS = hills(960, 100, 8, 48, [[17, 1, 2.2], [9, 3, 0.3], [4, 7, 1.1]], '#7fb092')

/** Meadow floor: grass tufts and a couple of flowers on top, dark soil specks
 * below. The base starts 8px down, so the surface sits 40px above the bottom
 * of the stage (where the runner's feet are). */
export const GROUND_LAYER = repeatTile(
  `<rect y="8" width="96" height="40" fill="${GROUND}"/>
<g fill="${GRASS_LIGHT}">
<rect y="8" width="96" height="4"/>
<rect x="8" y="4" width="8" height="4"/><rect x="12" y="0" width="4" height="4"/>
<rect x="40" y="2" width="8" height="6"/>
<rect x="64" y="4" width="8" height="4"/><rect x="68" y="0" width="4" height="4"/>
<rect x="84" y="4" width="4" height="4"/>
<rect x="26" y="4" width="2" height="4"/><rect x="55" y="4" width="2" height="4"/>
</g>
<rect x="24" y="0" width="6" height="4" fill="#9fb2ff"/>
<rect x="53" y="0" width="6" height="4" fill="#f5c542"/>
<g fill="${SOIL_DARK}">
<rect x="10" y="24" width="4" height="4"/><rect x="44" y="32" width="8" height="4"/>
<rect x="70" y="20" width="4" height="4"/><rect x="28" y="40" width="4" height="4"/>
<rect x="84" y="36" width="8" height="4"/>
</g>`,
  96,
  48,
)
