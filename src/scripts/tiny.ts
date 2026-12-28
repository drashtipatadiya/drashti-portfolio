/** The small stuff: a cursor to pick up, selection boxes, pencil marks, a copy button, a letter that knows your name. */
import { gsap } from 'gsap';
const NS = 'http://www.w3.org/2000/svg';
const MARKS = ['M8 24 20 36 40 10', 'M24 5 29 18 43 18 32 27 36 41 24 32 12 41 16 27 5 18 19 18Z', 'M24 24c2-3 6 0 4 4s-10 4-12-2 4-14 12-13 14 9 11 17-13 11-20 8', 'M4 26q5-12 10 0t10 0 10 0 10 0', 'M24 40C8 30 6 20 11 15s11-2 13 4c2-6 8-9 13-4s3 15-13 25Z', 'M24 4v9M24 35v9M4 24h9M35 24h9M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6'];
const COLOURS = ['#111111', '#cf3f22', '#e39a00', '#4434d6', '#119a48']; let n = 0;
export function tiny(signal: AbortSignal) {
  const o = { signal }, root = document.documentElement, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // pick the pixel cursor up and it is yours, on every page, until you put it back
  const pick = document.querySelector<HTMLElement>('[data-pick]'); const hold = (v: boolean) => { root.classList.toggle('held', v); if (pick) { pick.dataset.frame = v ? 'empty · put it back' : 'cursor.png · pick me up'; pick.setAttribute('aria-label', v ? 'Put the pixel cursor back' : 'Pick up the pixel cursor'); } };
  let held = false; try { held = sessionStorage.getItem('held') === '1'; } catch {} if (mouse) hold(held);
  if (pick) { const img = pick.querySelector('img')!; const nudge = gsap.timeline({ repeat: -1, repeatDelay: 3.2, delay: 5 }).to(img, { x: -9, y: -9, duration: .35, ease: 'power2.out' }).to(img, { x: 0, y: 0, duration: .5, ease: 'bounce.out' }).to(img, { scale: .84, duration: .08 }, '+=.12').to(img, { scale: 1, duration: .3, ease: 'back.out(4)' });
    pick.addEventListener('click', () => { held = !held; nudge.pause(0); hold(held); try { sessionStorage.setItem('held', held ? '1' : '0'); } catch {} if (!held) { gsap.fromTo(img, { y: -40, rotation: -14 }, { y: 0, rotation: 0, duration: .6, ease: 'bounce.out', onComplete: () => { nudge.play(); } }); } }, o); }
  // hover a picture and it gets the box a design tool would draw, with its real size
  if (mouse) {
    const f = document.createElement('div'); f.className = 'frame'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = '<i></i><i></i><i></i><i></i><b></b><em></em>'; document.body.append(f); const [name, size] = [f.querySelector('b')!, f.querySelector('em')!]; let on: HTMLElement | null = null; const s = { k: 0 };
    const follow = () => { if (!on) return; const r = on.getBoundingClientRect(), g = 5 + (1 - s.k) * 16; gsap.set(f, { x: r.left - g, y: r.top - g, width: r.width + g * 2, height: r.height + g * 2, opacity: s.k }); name.textContent = on.dataset.frame!; size.textContent = `${Math.round(r.width)} × ${Math.round(r.height)}`; if (r.bottom < 0 || r.top > innerHeight) leave(); };
    const leave = () => { on = null; gsap.killTweensOf(s); gsap.to(f, { opacity: 0, duration: .15 }); };
    document.querySelectorAll<HTMLElement>('.print img').forEach((i) => { if (!i.dataset.frame) i.dataset.frame = i.closest('.about') ? 'me.png' : `${document.querySelector('h1')?.textContent?.trim().toLowerCase().split(/\s+/).slice(0, 1) ?? 'image'}.png`; });
    document.querySelectorAll<HTMLElement>('[data-frame]').forEach((e) => { e.addEventListener('pointerenter', () => { on = e; gsap.killTweensOf(f, 'opacity'); gsap.fromTo(s, { k: 0 }, { k: 1, duration: .28, ease: 'back.out(2)' }); }, o); e.addEventListener('pointerleave', leave, o); }); gsap.ticker.add(follow); signal.addEventListener('abort', () => { gsap.ticker.remove(follow); f.remove(); });
  }
  // click the bare desk and a pencil leaves a mark
  addEventListener('click', (e) => { const t = e.target as Element; if (t.closest('a, button, input, textarea, label, img, canvas, figure, svg, [role=button], [data-pack], .fold, .helper, .bit, .press, .top, .teller, .crew, .mail') || getSelection()?.toString()) return; const v = document.createElementNS(NS, 'svg'); v.setAttribute('viewBox', '0 0 48 48'); v.setAttribute('class', 'scrib'); v.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(NS, 'path'); p.setAttribute('d', MARKS[n % MARKS.length]); p.setAttribute('stroke', COLOURS[n % COLOURS.length]); n++; v.append(p); v.style.left = `${e.pageX}px`; v.style.top = `${e.pageY}px`; document.body.append(v);
    gsap.timeline({ onComplete: () => v.remove() }).set(v, { rotation: gsap.utils.random(-20, 20) }).from(p, { drawSVG: '0%', duration: .5, ease: 'power1.inOut' }).to(p, { drawSVG: '100% 100%', duration: .4, ease: 'power1.in' }, '+=1.6'); }, o);
  // copy the address
  document.querySelectorAll<HTMLElement>('[data-copy]').forEach((b) => b.addEventListener('click', async () => { let ok = true; try { await navigator.clipboard.writeText(b.dataset.copy!); } catch { ok = false; } b.textContent = ok ? 'copied, talk soon' : 'copy didn’t work'; gsap.fromTo(b, { rotation: -7, scale: 1.25 }, { rotation: 0, scale: 1, duration: .5, ease: 'back.out(3)' }); setTimeout(() => { b.textContent = 'copy'; }, 2400); }, o));
  // the letter answers as you write your name
  const hello = document.querySelector<HTMLElement>('[data-hello]'), who = document.querySelector<HTMLInputElement>('#who'); if (hello && who) who.addEventListener('input', () => { const v = who.value.trim().split(/\s+/)[0].slice(0, 18), was = hello.textContent; hello.textContent = v ? `hi ${v}, nice to meet you` : ''; if (!was && v) gsap.from(hello, { x: -14, rotation: -4, opacity: 0, duration: .4, ease: 'back.out(2)' }); }, o);
  // the tab misses you
  const title = document.title; document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'your coffee’s getting cold' : title; }, o); signal.addEventListener('abort', () => { document.title = title; });
}
