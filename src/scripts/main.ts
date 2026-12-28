import { gsap } from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'; import { Draggable } from 'gsap/Draggable'; import { InertiaPlugin } from 'gsap/InertiaPlugin';
import Lenis from 'lenis'; import { pops } from './pops'; import { live } from './live'; import { films } from './films'; import { home } from './home'; import { parts } from './parts'; import { bits } from './bits'; import { doodle } from './doodle'; import { tiny } from './tiny'; import { under } from './under'; import { menu } from './menu'; import { ahead } from './ahead'; import { acts } from './acts'; import { arrive } from './arrive'; import { helper } from './helper'; import { crew } from './crew';
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, Draggable, InertiaPlugin); ScrollTrigger.config({ ignoreMobileResize: true });
let lenis: Lenis | undefined; gsap.ticker.add((t) => lenis?.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
let returning = false;
let stop: AbortController | undefined, ctx: gsap.Context | undefined;
function start() {
  stop = new AbortController(); const { signal } = stop, root = document.documentElement, mo = root.classList.contains('mo'), body = document.body;
  if (mo) { lenis = new Lenis({ lerp: .12 }); lenis.on('scroll', ScrollTrigger.update); }
  // the menu steps aside on the way down, and is back on the way up or once the end of the page is in sight
  const top = document.querySelector('.top')!, foot = document.querySelector('.foot'); let last = scrollY; const end = () => (foot ? foot.getBoundingClientRect().top < innerHeight + 40 : scrollY + innerHeight > root.scrollHeight - 80);
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - last) < 6 && !end()) return; top.classList.toggle('away', y > last && y - last < innerHeight && y > 260 && !end()); last = y; }, { passive: true, signal });
  menu((still) => { if (still) lenis?.stop(); else lenis?.start(); }, signal);
  // a link to a place on this same page: only we move the page. The router and the smooth scroll used to both answer the click and pull it back to the top
  document.addEventListener('click', (e) => { const a = (e.target as Element).closest?.('a'); if (!a || !a.hash || a.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.origin !== location.origin || a.pathname.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '')) return; const to = document.getElementById(a.hash.slice(1)); if (!to) return; e.preventDefault(); history.replaceState(history.state, '', a.hash); const y = () => Math.round(to.getBoundingClientRect().top + scrollY);
    requestAnimationFrame(() => { if (a.matches('.skip')) { to.tabIndex = -1; to.focus({ preventScroll: true }); } if (!lenis) { scrollTo(0, y()); return; } const glide = lenis, near = Math.abs(y() - scrollY) < innerHeight * 1.5; glide.scrollTo(y(), { duration: near ? .8 : 1.3, force: true, onComplete: () => { if (Math.abs(y() - scrollY) > 3) glide.scrollTo(y(), { immediate: true, force: true }); } }); }); }, { capture: true, signal });
  ctx = gsap.context(() => { pops(mo, signal); films(mo, signal); if (body.dataset.page === 'home') home(mo, signal); parts(mo, signal); if (mo) { live(signal); bits(signal); tiny(signal); under(signal); acts(signal); crew(signal); } }); doodle(mo, signal); // pinned scenes make the page longer, so find the place again once they are measured
  const place = () => { ScrollTrigger.refresh(); const at = returning ? Number(history.state?.scrollY ?? 0) : document.getElementById(location.hash.slice(1)); returning = false; if (!at) return; const y = typeof at === 'number' ? at : at.getBoundingClientRect().top + scrollY; history.replaceState({ ...history.state, scrollY: y }, ''); if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else scrollTo(0, y); };
  document.fonts.ready.then(() => { if (!signal.aborted) requestAnimationFrame(place); });
}
document.addEventListener('astro:before-preparation', (e) => { document.documentElement.classList.add('going'); (e as Event & { sourceElement?: Element }).sourceElement?.querySelector('.film')?.classList.add('go'); document.querySelectorAll('video').forEach((v) => v.pause()); returning = (e as Event & { navigationType?: string }).navigationType === 'traverse'; });
document.addEventListener('astro:page-load', () => { start(); helper(); ahead(); }); document.addEventListener('astro:after-swap', arrive);
// loops started on the last page would go on forever, so anything moving that is no longer on the page stops
document.addEventListener('astro:page-load', () => { for (const t of gsap.globalTimeline.getChildren(true, true, false) as gsap.core.Tween[]) { const e = t.targets(); if (e.length && e.every((x) => x instanceof Element && !x.isConnected)) t.kill(); } });
// a jump ends any glide that is still going, so the two never fight
addEventListener('jump', (e) => { const y = (e as CustomEvent<number>).detail; if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); });
document.addEventListener('astro:before-swap', () => { stop?.abort(); ctx?.revert(); lenis?.destroy(); lenis = undefined; });
