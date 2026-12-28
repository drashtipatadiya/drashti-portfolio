/** Ink for the doodle pad: how each tool leaves its mark, and how a drawing travels inside a link. */
export type Stroke = { t: number; c: number; p: number[] }; export type Doodle = { w: number; h: number; s: Stroke[] };
/** its own subject for every email, or Gmail stacks them all in one conversation */
export const subject = (name: string) => `${name || 'Someone'} left you a doodle (${new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true }).format(new Date())})`;
export const INKS = ['#111111', '#e39a00', '#4434d6', '#119a48', '#cf3f22'];
/** 0 to 4 is one of the inks, anything from 16 up is any other colour (16 + its rgb number) */
export const hueOf = (c: number, ink = INKS[0]) => (c >= 16 ? `#${(c - 16).toString(16).padStart(6, '0')}` : c ? INKS[c] : ink);
/** points close together along a smooth curve through the stroke, with how fast the hand was there */
function along(p: number[], gap: number, each: (x: number, y: number, pace: number) => void) {
  const n = p.length / 2; if (n < 2) return each(p[0], p[1], 0); let ax = p[0], ay = p[1];
  for (let i = 1; i < n; i++) { const cx = p[i * 2 - 2], cy = p[i * 2 - 1], last = i === n - 1, bx = last ? p[i * 2] : (cx + p[i * 2]) / 2, by = last ? p[i * 2 + 1] : (cy + p[i * 2 + 1]) / 2, len = Math.hypot(cx - ax, cy - ay) + Math.hypot(bx - cx, by - cy), k = Math.max(1, Math.ceil(len / gap)), pace = Math.hypot(p[i * 2] - cx, p[i * 2 + 1] - cy);
    for (let j = 1; j <= k; j++) { const t = j / k, u = 1 - t; each(u * u * ax + 2 * u * t * cx + t * t * bx, u * u * ay + 2 * u * t * cy + t * t * by, pace); } ax = bx; ay = by; }
}
export function paint(c: CanvasRenderingContext2D, s: Stroke, ink = INKS[0]) {
  const hue = hueOf(s.c, ink); c.save(); c.fillStyle = c.strokeStyle = hue; c.lineCap = c.lineJoin = 'round';
  if (s.t === 0) { let r = Math.round(s.p[0] * 7 + s.p[1] * 13) + 1; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; c.globalAlpha = .62; along(s.p, .9, (x, y) => { for (let i = 0; i < 3; i++) { const q = .5 + rnd() * .8; c.fillRect(x + (rnd() - .5) * 3.4, y + (rnd() - .5) * 3.4, q, q); } }); }
  else if (s.t === 2) { let w = 2.5; along(s.p, 1, (x, y, pace) => { w += (Math.max(3, Math.min(15, 16 - pace * .55)) - w) * .07; c.beginPath(); c.arc(x, y, w / 2, 0, 7); c.fill(); }); }
  else { if (s.t === 3) c.globalCompositeOperation = 'destination-out'; c.lineWidth = s.t === 3 ? 32 : 8; c.beginPath(); c.moveTo(s.p[0], s.p[1]); along(s.p, 2, (x, y) => c.lineTo(x + .01, y)); c.stroke(); }
  c.restore();
}
/** only the part of the sheet that was drawn on, with some paper around it */
export function trim(d: Doodle): Doodle {
  let l = 1e9, t = 1e9, r = -1e9, b = -1e9; for (const s of d.s) if (s.t !== 3) for (let i = 0; i < s.p.length; i += 2) { l = Math.min(l, s.p[i]); r = Math.max(r, s.p[i]); t = Math.min(t, s.p[i + 1]); b = Math.max(b, s.p[i + 1]); }
  if (l > r) return d; const w = Math.round(Math.max(r - l + 72, 300)), h = Math.round(Math.max(b - t + 72, 200)), x = Math.round((l + r - w) / 2), y = Math.round((t + b - h) / 2);
  return { w, h, s: d.s.map((s) => ({ ...s, p: s.p.map((v, i) => v - (i % 2 ? y : x)) })) };
}
const pipe = async (b: Uint8Array<ArrayBuffer>, by: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(by)).arrayBuffer());
/** the drawing as a short text for a link. Very long drawings lose a few points, not lines */
export async function pack(d: Doodle, most = 7000): Promise<string> {
  for (let skip = 1; ; skip++) { const text = [`${Math.round(d.w)},${Math.round(d.h)}`, ...d.s.map((s) => { let x = 0, y = 0; const n = s.p.length / 2, out: number[] = [s.t, s.c]; for (let i = 0; i < n; i++) if (i % skip === 0 || i === n - 1) { const a = Math.round(s.p[i * 2]), b = Math.round(s.p[i * 2 + 1]); out.push(a - x, b - y); x = a; y = b; } return out.join(','); })].join(';');
    const z = await pipe(new TextEncoder().encode(text), new CompressionStream('deflate-raw')); let bin = ''; for (const v of z) bin += String.fromCharCode(v); const out = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); if (out.length <= most || skip > 11) return out; }
}
/** anything can be typed into a link, so only sane numbers get through */
export async function unpack(text: string): Promise<Doodle | null> {
  try { if (!text || text.length > 40000) return null; const z = Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (e) => e.charCodeAt(0)), raw = new TextDecoder().decode(await pipe(z, new DecompressionStream('deflate-raw'))); if (raw.length > 400000) return null; const [size, ...rest] = raw.split(';'), [w, h] = size.split(',').map(Number); if (!(w > 50 && w < 3000 && h > 50 && h < 3000)) return null;
    const s = rest.slice(0, 2000).map((e) => { const v = e.split(',').map(Number); let x = 0, y = 0; const p: number[] = []; for (let i = 2; i + 1 < v.length; i += 2) { x += v[i]; y += v[i + 1]; if (Number.isFinite(x) && Number.isFinite(y) && Math.abs(x) < 5000 && Math.abs(y) < 5000) p.push(x, y); } return { t: [0, 1, 2, 3].includes(v[0]) ? v[0] : 1, c: INKS[v[1]] || (Number.isInteger(v[1]) && v[1] >= 16 && v[1] <= 16 + 0xffffff) ? v[1] : 0, p }; }).filter((e) => e.p.length); return s.length ? { w, h, s } : null; } catch { return null; }
}
