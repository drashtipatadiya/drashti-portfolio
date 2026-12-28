import { gsap } from 'gsap'; import { came } from './arrive'; import { Draggable } from 'gsap/Draggable';
const all = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];
export function bits(signal: AbortSignal) {
  const o = { signal };
  for (const b of all('[data-bit]')) {
    const inn = b.querySelector<HTMLElement>('.in')!, pics = all('img', b); let k = 0, busy = false;
    // the first screen has its own entrance, so the picture there only spins
    if (!b.closest('.hero')) gsap.timeline({ scrollTrigger: { trigger: b, start: 'top 84%' } }).from(b, { '--open': 0, duration: .5, ease: 'back.out(1.6)' }, .25).from(inn, { y: -70, rotation: 40, scale: .3, opacity: 0, duration: .6, ease: 'bounce.out' }, .35);
    // turn it over like a coin; more photos wait on the other side
    const turn = () => { if (busy) return; busy = true; const s = { a: 0 }; let half = false; gsap.to(s, { a: 360, duration: .75, ease: 'power2.inOut', onUpdate: () => { if (!half && s.a >= 90) { half = true; pics[k].classList.remove('on'); k = (k + 1) % pics.length; pics[k].classList.add('on'); } inn.style.transform = `perspective(500px) translateY(${-Math.sin(s.a / 360 * Math.PI) * 14}px) rotateY(${s.a < 90 ? s.a : s.a < 270 ? s.a - 180 : s.a - 360}deg)`; }, onComplete: () => { inn.style.transform = ''; busy = false; } }); };
    b.addEventListener('pointerenter', turn, o); b.addEventListener('click', turn, o); if (pics.length > 1) { let seen = 0; const t = setInterval(() => { if (b.closest('.hero:not(.open)')) { seen = 0; return; } if (!document.hidden && b.getBoundingClientRect().top > 0 && b.getBoundingClientRect().top < innerHeight && ++seen > 1) turn(); }, 3600); signal.addEventListener('abort', () => clearInterval(t)); }
  }
  // the photo on the about page hangs from its tape: it sways a little by itself, and swings when the pointer brushes past
  for (const f of all('[data-hang]')) { gsap.set(f, { transformOrigin: '50% 0%', willChange: 'transform' }); const turn = gsap.quickSetter(f, 'rotation', 'deg'); let a = 0, v = came.inside ? 26 : 0, t = 0;
    f.addEventListener('pointermove', (e) => { v = gsap.utils.clamp(-46, 46, v - e.movementX * .55); }, { ...o, passive: true }); f.addEventListener('pointerdown', (e) => { const r = f.getBoundingClientRect(); v = e.clientX < r.left + r.width / 2 ? -40 : 40; }, o);
    const tick = (_: number, ms: number) => { const s = Math.min(ms, 40) / 1000; t += s; v += (Math.sin(t * 1.25) * 7 - a * 17 - v * 1.15) * s; a += v * s; turn(a); }; gsap.ticker.add(tick); signal.addEventListener('abort', () => gsap.ticker.remove(tick)); }
  let z = 3;
  all('[data-cut]').forEach((el, i) => {
    const img = el.querySelector('img')!, s = i % 2 ? 1 : -1; const late = el.closest('.hero') ? 3.5 : 0; const tl = gsap.timeline({ delay: late, scrollTrigger: late ? undefined : { trigger: el, start: 'top 88%' } });
    tl.from(el, { x: 260 * s, y: -120, rotation: 70 * s, opacity: 0, duration: .8, ease: 'power3.out' }); if (el.dataset.cut) { gsap.set(img, { transformOrigin: '50% 96%' }); gsap.to(img, { rotation: 3.5, duration: 2.1, ease: 'sine.inOut', yoyo: true, repeat: -1 }); }
    let px = 0; const d = Draggable.create(el, { zIndexBoost: false, type: 'x,y', inertia: true, onPress() { el.style.zIndex = String(++z); px = this.x; gsap.to(img, { scale: 1.07, duration: .2 }); }, onDrag() { gsap.to(el, { rotation: gsap.utils.clamp(-25, 25, (this.x - px) * 1.6), duration: .4 }); px = this.x; }, onRelease() { gsap.to(img, { scale: 1, duration: .4, ease: 'back.out(3)' }); } })[0]; signal.addEventListener('abort', () => d.kill());
  });
}
