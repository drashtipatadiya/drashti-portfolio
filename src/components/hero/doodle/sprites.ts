/** Tiny pixel-art sprites, drawn one grid-cell at a time onto an offscreen
 * canvas and exported as data URLs. "." is always empty; every other
 * character is a palette key. Rows are padded to equal width before drawing
 * so hand-transcribed ASCII art doesn't need to be perfectly rectangular. */

const INK = '#141414'

const PALETTE: Record<string, string> = {
  X: INK,
  K: INK,
  W: '#ffffff',
  G: '#d9dce8',
  Y: '#f5c542',
  O: '#d9902a',
  D: '#b8741c',
  C: '#f2a65a',
  c: '#d27f35',
  P: '#ff5a36',
  p: '#c43d20',
  E: '#f4ede0',
  S: '#2343c4',
  s: '#9fb2ff',
  L: '#3f7d5c',
  l: '#22503a',
}

type Grid = string[]

function pad(rows: Grid): Grid {
  const width = Math.max(...rows.map((r) => r.length))
  return rows.map((r) => r.padEnd(width, '.'))
}

/** Adds a 1px ink outline around any shape: every empty cell adjacent to a
 * filled one becomes ink, on a grid padded by one cell on every side. */
function outline(rawRows: Grid): Grid {
  const rows = pad(rawRows)
  const h = rows.length
  const w = rows[0].length
  const padded: string[][] = []
  for (let y = -1; y <= h; y++) {
    const row: string[] = []
    for (let x = -1; x <= w; x++) {
      row.push(y >= 0 && y < h && x >= 0 && x < w ? rows[y][x] : '.')
    }
    padded.push(row)
  }
  const ph = padded.length
  const pw = padded[0].length
  const result = padded.map((r) => [...r])
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      if (padded[y][x] !== '.') continue
      const touches =
        (y > 0 && padded[y - 1][x] !== '.') ||
        (y < ph - 1 && padded[y + 1][x] !== '.') ||
        (x > 0 && padded[y][x - 1] !== '.') ||
        (x < pw - 1 && padded[y][x + 1] !== '.')
      if (touches) result[y][x] = 'X'
    }
  }
  return result.map((r) => r.join(''))
}

function spriteDataUrl(rawRows: Grid, scale: number, palette: Record<string, string> = PALETTE): string {
  const rows = pad(rawRows)
  const h = rows.length
  const w = rows[0].length
  const canvas = document.createElement('canvas')
  canvas.width = w * scale
  canvas.height = h * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  ctx.imageSmoothingEnabled = false
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x]
      if (ch === '.') continue
      ctx.fillStyle = palette[ch] ?? INK
      ctx.fillRect(x * scale, y * scale, scale, scale)
    }
  }
  return canvas.toDataURL('image/png')
}

const COIN: Grid = [
  '....OOOO....',
  '..OOYYYYOO..',
  '.OYYWWYYYYO.',
  '.OYWYYYYYYO.',
  'OYYWYYDDYYYO',
  'OYYYYDYYDYYO',
  'OYYYYDYYDYYO',
  'OYYYYYDDYYYO',
  '.OYYYYYYYDO.',
  '.OYYYYYYDDO.',
  '..OODDDDOO..',
  '....OOOO....',
]

const CURSOR: Grid = [
  'X...........',
  'XX..........',
  'XWX.........',
  'XWWX........',
  'XWWGX.......',
  'XWWGGX......',
  'XWWGGGX.....',
  'XWWGGGGX....',
  'XWWGGGGGX...',
  'XWWGGGGGGX..',
  'XWWGGGGXXXX.',
  'XWWXGGGX....',
  'XWX.XGGGX...',
  'XX..XGGGX...',
  'X....XGGGX..',
  '.....XGGGX..',
  '......XXX...',
]

const SPARKLE: Grid = [
  '....S....',
  '....S....',
  '...SsS...',
  '..SsWsS..',
  'SSsWWWsSS',
  '..SsWsS..',
  '...SsS...',
  '....S....',
  '....S....',
]

const CAT_BODY = [
  '.............C...C..',
  '.............CC.CC..',
  'C............CCCCC..',
  'C............CKCKC..',
  '.C...........CCPCC..',
  '..CCCCCCCCCCCCCCC...',
  '..CCcCCWWCcCCCCC....',
  '..CCcCWWWWcCCCCC....',
  '..CCCCCCCCCCCCCC....',
]
// two walk-cycle frames, differing only in the feet row, so the legs
// appear to step while patrolling.
const CAT_A: Grid = outline([...CAT_BODY, '..CC.CC......CC.CC..'])
const CAT_B: Grid = outline([...CAT_BODY, '...CC.CC....CC.CC...'])

const DOG_BODY = [
  '..............KK......',
  '.............KEEE.....',
  '............KKEKEE....',
  '............KEEEEEK...',
  'E...........KEEEE.....',
  '.E..........EEEE......',
  '..EEEEEEEKKEEEE.......',
  '..EEEKKEEEEEEEE.......',
  '..EEEKKEEEEEEEE.......',
]
// two walk-cycle frames, differing only in the feet row, so the legs
// appear to step while patrolling (same approach as the cat).
const DOG_A: Grid = outline([...DOG_BODY, '..EE.EE.....EE.EE.....'])
const DOG_B: Grid = outline([...DOG_BODY, '...EE.EE...EE.EE......'])

const PLANT: Grid = [
  '....P......P.....',
  '...PpP....PpP....',
  '....l......l.....',
  '.L..l..L...l..L..',
  '.LL.l.LL..l..LL..',
  'LlL.lLlL..lLlLl..',
  'LlLLLlLLL.LLlLL..',
  'LllLLllLlLLllLLL.',
  '.LllLllLLllLllLL.',
  '.LlllLLlllLlllL..',
  '..LLLllllLLLLL...',
  '...LLLLLLLLLL....',
]

const CAMERA: Grid = outline([
  '...GGGG.........',
  '..GGGGGGG.......',
  'GGGGGGGGGGGGGGG.',
  'GSSSSSSSSSSSSSG.',
  'GSSSsssssssSSG..',
  'GSSssYWYssSSG...',
  'GSSSsssssssSSG..',
  'GSSSSSSSSSSSSSG.',
])

const FLOWER: Grid = outline([
  '...PPP...',
  '..PpppP..',
  '.PppWppP.',
  'PppWWWppP',
  'PppWWWppP',
  '.PppWppP.',
  '..PpppP..',
  '...PPP...',
])

const BOOK: Grid = outline([
  '......l.......',
  'EEEEEEl.EEEEEE',
  'EWEWEEl.EEWEWE',
  'EEWEEEl.EEEWEE',
  'EEEEEWl.WEEEEE',
  'EEEEEEl.EEEEEE',
  'DDDDDDl.DDDDDD',
])

let cache: Partial<Record<string, string>> = {}

function memo(key: string, build: () => string): string {
  if (typeof document === 'undefined') return ''
  if (!cache[key]) cache[key] = build()
  return cache[key]!
}

export function coinUrl(scale = 4): string {
  return memo(`coin-${scale}`, () => spriteDataUrl(COIN, scale))
}

export function cursorUrl(scale = 3): string {
  return memo(`cursor-${scale}`, () => spriteDataUrl(CURSOR, scale))
}

export function sparkleUrl(scale = 5): string {
  return memo(`sparkle-${scale}`, () => spriteDataUrl(SPARKLE, scale))
}

export function catUrl(scale = 5, frame: 'A' | 'B' = 'A'): string {
  return memo(`cat-${scale}-${frame}`, () => spriteDataUrl(frame === 'A' ? CAT_A : CAT_B, scale))
}

export function dogUrl(scale = 5, frame: 'A' | 'B' = 'A'): string {
  return memo(`dog-${scale}-${frame}`, () => spriteDataUrl(frame === 'A' ? DOG_A : DOG_B, scale))
}

export function plantUrl(scale = 6): string {
  return memo(`plant-${scale}`, () => spriteDataUrl(PLANT, scale))
}

export function cameraUrl(scale = 6): string {
  return memo(`camera-${scale}`, () => spriteDataUrl(CAMERA, scale))
}

export function bookUrl(scale = 6): string {
  return memo(`book-${scale}`, () => spriteDataUrl(BOOK, scale))
}

export function flowerUrl(scale = 7): string {
  return memo(`flower-${scale}`, () => spriteDataUrl(FLOWER, scale))
}

export function folderUrl(scale = 4): string {
  return memo(`folder-${scale}`, () => {
    const w = 28
    const h = 22
    const canvas = document.createElement('canvas')
    canvas.width = w * scale
    canvas.height = h * scale
    const ctx = canvas.getContext('2d')
    if (!ctx) return ''
    ctx.imageSmoothingEnabled = false
    const a = '#2343c4'
    const b = '#3b5be0'

    for (let y = 2; y < 9; y++) {
      for (let x = 0; x < 13; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? a : b
        ctx.fillRect(x * scale, y * scale, scale, scale)
      }
    }
    for (let y = 6; y < h; y++) {
      for (let x = 0; x < w; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? a : b
        ctx.fillRect(x * scale, y * scale, scale, scale)
      }
    }
    for (let y = 9; y < h; y++) {
      for (let x = 0; x < w; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? b : a
        ctx.fillRect(x * scale, y * scale, scale, scale)
      }
    }
    ctx.fillStyle = '#8da0f2'
    ctx.fillRect(0, 9 * scale, w * scale, Math.max(1, scale * 0.5))

    ctx.strokeStyle = INK
    ctx.lineWidth = Math.max(1, scale * 0.45)
    ctx.strokeRect(scale * 0.3, 6 * scale + scale * 0.3, (w - 0.6) * scale, (h - 6 - 0.6) * scale)
    ctx.strokeRect(scale * 0.3, 2 * scale + scale * 0.3, 12.4 * scale, 6.4 * scale)

    return canvas.toDataURL('image/png')
  })
}
