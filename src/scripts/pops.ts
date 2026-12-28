import { gsap } from 'gsap'; import { came } from './arrive';
/** Each project picture arrives as a wireframe and then finishes itself, always all the way. The screens lean after the pointer. */
export function pops(mo: boolean, signal: AbortSignal) {
  if (!mo) return;
  for (const p of document.querySelectorAll<HTMLElement>('[data-pop]')) {
    const scr = [...p.querySelectorAll<HTMLElement>('.real .scr')], twin = [...p.querySelectorAll<HTMLElement>('.blue .scr')], now = p.dataset.pop === 'now';
    if (!(now && came.inside)) { const tl = gsap.timeline(now ? { delay: .4 } : { scrollTrigger: { trigger: p, start: 'top 62%' } }); scr.forEach((e, i) => { tl.fromTo([e, twin[i]], { y: 40 + i * 40 }, { y: 0, duration: 1.1, ease: 'power3.out' }, i * .1).fromTo(e.querySelector('.wire'), { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(100% 0% 0% 0%)', duration: .95, ease: 'power2.inOut' }, .25 + i * .18); }); }
    if (!matchMedia('(hover: hover)').matches) continue; const host = p.closest('a') ?? p, k = gsap.utils.clamp(-1, 1), far = scr.map((e) => +e.style.getPropertyValue('--z')), to = scr.map((e, i) => [e, twin[i]].map((q) => [gsap.quickTo(q, 'xPercent', { duration: .8, ease: 'power3.out' }), gsap.quickTo(q, 'yPercent', { duration: .8, ease: 'power3.out' })])); const lean = (x: number, y: number) => to.forEach((t, i) => t.forEach(([a, b]) => { a(x * far[i] / scr[i].offsetWidth * 100); b(y * far[i] / scr[i].offsetHeight * 100); }));
    host.addEventListener('pointermove', (e) => { const b = p.getBoundingClientRect(); lean(k((e.clientX - b.left) / b.width * 2 - 1), k((e.clientY - b.top) / b.height * 2 - 1)); }, { signal }); host.addEventListener('pointerleave', () => lean(0, 0), { signal });
  }
}
