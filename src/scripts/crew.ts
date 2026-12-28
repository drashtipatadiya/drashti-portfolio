/** The crew walks on the page itself: headings, pictures and paper edges are the floor. */
import { gsap } from 'gsap';
interface Perch { e: Element; text: boolean }
interface One { el: HTMLElement; bod: SVGElement; legs: SVGElement[]; pups: SVGElement[]; say: HTMLElement; on: Perch | null; at: number; dir: number; mode: 'off' | 'walk' | 'stand' | 'hop'; until: number; x: number; y: number; from: [number, number]; t: number; long: number; step: number; speed: number; sx: number; look: number; talk: number }
const FLOOR = 'h1, h2, h3, .print > div, .pop, .cv, .tell, .foot > p, .pile, .bill';
export function crew(signal: AbortSignal) {
  const box = document.querySelector<HTMLElement>('[data-crew]'); if (!box) return;
  const floors: Perch[] = [...document.querySelectorAll(FLOOR)].filter((e) => !e.closest('.xray, .helper, .top, .pin, .letter, .crew, [aria-hidden=true]')).map((e) => ({ e, text: e.matches('h1, h2, h3, .tell, .foot > p') })), range = document.createRange();
  /** the walkable line on top of something: left, right, height */
  const edge = (p: Perch) => { let r: DOMRect = p.e.getBoundingClientRect(); if (p.text) { range.selectNodeContents(p.e); r = range.getClientRects()[0] ?? r; const w = range.getBoundingClientRect(); return { l: Math.max(14, w.left), r: Math.min(innerWidth - 14, w.right), y: w.top - 4 }; } return { l: Math.max(14, r.left + 8), r: Math.min(innerWidth - 14, r.right - 8), y: r.top }; };
  const open = (p: Perch, x: number, y: number) => { const e = document.elementFromPoint(x, y - 18); return !e || !!e.closest('.crew') || e.contains(p.e) || e.matches('.pin, main, section'); };
  const all: One[] = [...box.children].map((c, i) => { const el = c as HTMLElement; return { el, bod: el.querySelector('.bod')!, legs: [...el.querySelectorAll<SVGElement>('.foot-l')], pups: [...el.querySelectorAll<SVGElement>('.pup')], say: el.querySelector('p')!, on: null, at: 0, dir: i % 2 ? 1 : -1, mode: 'off', until: (document.body.dataset.page === 'home' ? 4.5 : 1.2) + i * .9, x: 0, y: 0, from: [0, 0], t: 0, long: 1, step: i, speed: 20 + i * 4, sx: 1, look: 0, talk: 0 }; });
  let time = 0; const mouse = { x: -999, y: -999 }; addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { signal, passive: true });
  const fits = (y: number) => y > 118 && y < innerHeight - 4;
  /** somewhere in view, not too far, where nobody else stands */
  const pick = (o: One) => { const near = floors.filter((p) => p !== o.on && !all.some((a) => a !== o && a.on === p)).map((p) => ({ p, g: edge(p) })).filter(({ g }) => fits(g.y) && g.r - g.l > 50); if (!near.length) return null; for (let k = 0; k < 5; k++) { const { p, g } = gsap.utils.random(near), x = gsap.utils.random(g.l + 10, g.r - 10); if (open(p, x, g.y)) return { p, at: x - g.l }; } return null; };
  const hop = (o: One) => { const to = pick(o); if (!to) { o.until = time + 1; if (o.on && !fits(edge(o.on).y)) { o.on = null; o.mode = 'off'; } return; } const g = edge(to.p), x = g.l + to.at; if (!o.on || o.y < 60 || o.y > innerHeight + 40) { o.x = gsap.utils.clamp(20, innerWidth - 20, x + gsap.utils.random(-90, 90)); o.y = -40; } o.from = [o.x, o.y]; o.on = to.p; o.at = to.at; o.dir = x > o.x ? 1 : -1; o.t = 0; o.long = gsap.utils.clamp(.6, 1.15, Math.hypot(x - o.x, g.y - o.y) / 620); o.mode = 'hop'; };
  const speak = (o: One) => { o.say.textContent = gsap.utils.random(o.el.dataset.says!.split('|')); o.talk = time + 1.6; gsap.fromTo(o.say, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .25, ease: 'back.out(2)' }); gsap.to(o.say, { opacity: 0, duration: .25, delay: 1.5 }); };
  // touch one and it says something, then runs off
  for (const o of all) { const boo = () => { if (o.mode === 'hop' || o.mode === 'off' || o.talk > time) return; speak(o); o.mode = 'stand'; o.until = time + .95; o.look = 1; gsap.fromTo(o.bod, { y: 0 }, { y: -7, duration: .14, yoyo: true, repeat: 1, ease: 'power2.out' }); }; o.el.addEventListener('pointerenter', boo, { signal }); o.el.addEventListener('click', () => { boo(); o.until = Math.min(o.until, time + .5); }, { signal }); }
  const tick = (_: number, ms: number) => { const dt = Math.min(ms, 50) / 1000; time += dt;
    for (const o of all) { if (o.el.offsetParent === null && getComputedStyle(o.el).display === 'none') continue; let tilt = 0, sy = 1, sx = 1, swing = 0;
      if (o.mode === 'off') { o.el.style.visibility = 'hidden'; if (time > o.until) hop(o); if (o.mode === 'off') continue; }
      const g = edge(o.on!);
      if (o.mode === 'hop') { o.t += dt / o.long; const k = Math.min(1, o.t), tx = g.l + o.at, up = Math.max(36, 70 - Math.abs(g.y - o.from[1]) * .1); o.x = o.from[0] + (tx - o.from[0]) * k; o.y = o.from[1] + (g.y - o.from[1]) * k - Math.sin(k * Math.PI) * up; tilt = o.dir * Math.sin(k * Math.PI) * 14; sy = 1 + Math.sin(k * Math.PI) * .1; sx = 2 - sy; swing = 2; if (k === 1) { o.mode = 'stand'; o.until = time + .35; o.look = 0; o.sx = .72; } }
      else { if (!fits(g.y + 10)) { hop(o); if ((o.mode as One['mode']) !== 'hop') o.y = g.y; }
        else if (o.mode === 'walk') { o.at += o.dir * o.speed * dt; o.step += dt * 11; const w = g.r - g.l; if (o.at < 4 || o.at > w - 4 || !open(o.on!, g.l + o.at + o.dir * 10, g.y)) { o.at = gsap.utils.clamp(4, Math.max(4, w - 4), o.at); o.dir *= -1; } swing = 1; tilt = Math.sin(o.step) * 5; if (time > o.until) { o.mode = 'stand'; o.until = time + gsap.utils.random(.8, 2.4); } }
        else if (time > o.until) { if (o.look || Math.random() < .3) { o.look = 0; hop(o); } else { o.mode = 'walk'; if (Math.random() < .4) o.dir *= -1; o.until = time + gsap.utils.random(2, 6); } }
        if ((o.mode as One['mode']) === 'off') { o.el.style.visibility = 'hidden'; continue; } if ((o.mode as One['mode']) !== 'hop') { o.x = g.l + o.at; o.y = g.y; } }
      // squash on landing springs back
      o.sx += (1 - o.sx) * Math.min(1, dt * 9); if (o.mode !== 'hop') { sy = o.sx; sx = 2 - o.sx; }
      o.el.style.visibility = 'visible'; o.el.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`; o.el.style.zIndex = o.talk > time ? '2' : '';
      o.bod.parentElement!.style.cssText = `transform-origin:50% 100%;transform:rotate(${tilt.toFixed(1)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
      // short steps: one foot lifts and reaches while the other stays down. In the air both dangle
      o.legs.forEach((l, i) => { const a = o.step + i * Math.PI, up = swing === 1 ? Math.max(0, Math.sin(a)) * 3.6 : 0, go = swing === 1 ? -Math.cos(a) * 3 * o.dir : 0; l.setAttribute('transform', `translate(${go.toFixed(1)} ${(swing === 2 ? 2.4 : -up).toFixed(1)})`); });
      const dx = mouse.x - o.x, dy = mouse.y - (o.y - 30), d = Math.hypot(dx, dy) || 1, near = d < 260; o.pups.forEach((p) => p.setAttribute('transform', `translate(${((near ? dx / d : o.dir) * 2.3).toFixed(1)} ${((near ? dy / d : 0) * 2.3).toFixed(1)})`)); } };
  gsap.ticker.add(tick); signal.addEventListener('abort', () => { gsap.ticker.remove(tick); for (const o of all) o.el.style.visibility = 'hidden'; });
}
