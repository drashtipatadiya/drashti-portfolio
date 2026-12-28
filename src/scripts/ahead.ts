/** Pages are fetched before they are clicked and kept in memory, so a click only has to swap the page. If anything is missing or old, the router loads the page the normal way. */
type Prep = Event & { to: URL; newDocument: Document; loader: () => Promise<void>; signal: AbortSignal };
const kept = new Map<string, { html: string; at: number }>(), asked = new Set<string>(), FRESH = 15 * 60_000;
const key = (u: URL) => u.pathname.replace(/\/$/, '') || '/', page = (u: URL) => u.origin === location.origin && !/\.\w+$/.test(u.pathname) && !u.pathname.startsWith('/api');
const sheets = (d: ParentNode) => [...d.querySelectorAll<HTMLLinkElement>('link[rel=stylesheet]')].map((l) => l.getAttribute('href')!);
/** the styles are asked for once; the browser keeps them */
const style = (href: string, now = false) => new Promise<boolean>((done) => { if (sheets(document).includes(href)) return done(true); const l = document.createElement('link'); l.rel = now ? 'preload' : 'prefetch'; l.as = 'style'; l.href = href; l.onload = () => done(true); l.onerror = () => done(false); document.head.append(l); });
async function get(u: URL) {
  const k = key(u), old = kept.get(k); if (asked.has(k) || (old && Date.now() - old.at < FRESH)) return; asked.add(k);
  try { const r = await fetch(k); if (r.ok && !r.redirected && r.headers.get('content-type')?.includes('html')) { const html = await r.text(); if (!old) sheets(new DOMParser().parseFromString(html, 'text/html')).forEach((h) => style(h)); kept.set(k, { html, at: Date.now() }); } } catch { /* the click will fetch it */ } asked.delete(k);
}
let quiet = 0;
export function ahead() {
  clearTimeout(quiet); if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
  // one by one, after the page itself has settled
  quiet = window.setTimeout(async () => { for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href]')) { const u = new URL(a.href); if (page(u) && key(u) !== key(new URL(location.href))) await get(u); } }, 700);
}
const near = (e: Event) => { const a = (e.target as Element).closest?.('a'); if (!a?.href) return; const u = new URL(a.href); if (page(u) && key(u) !== key(new URL(location.href))) get(u); };
for (const n of ['pointerover', 'pointerdown', 'focusin']) document.addEventListener(n, near, { passive: true });
document.addEventListener('astro:before-preparation', (ev) => { const e = ev as Prep, have = kept.get(key(e.to)), usual = e.loader; if (!have || Date.now() - have.at > FRESH) return;
  e.loader = async () => { const d = new DOMParser().parseFromString(have.html, 'text/html'); if (!(await Promise.all(sheets(d).map((h) => style(h, true)))).every(Boolean)) { kept.delete(key(e.to)); return usual(); } d.querySelectorAll('noscript').forEach((n) => n.remove()); e.newDocument = d; }; });
