import { gsap } from 'gsap';
/** The project films. A card is laid down as it comes in and leans away as it leaves, and its film only plays while you can see it. */
export function films(mo: boolean, signal: AbortSignal) {
  const cards = [...document.querySelectorAll<HTMLElement>('[data-film]')]; if (!cards.length) return;
  const near = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { const v = e.target.querySelector('video')!; if (!v.src) { v.src = v.dataset.src!; v.preload = 'auto'; } near.unobserve(e.target); } }, { rootMargin: '90% 0px' });
  // whatever stops a film (a broken download, another tab, a sleeping phone), it starts again as soon as it can
  const on = new Set<HTMLVideoElement>(), tries = new Map<HTMLVideoElement, number>();
  const play = (v: HTMLVideoElement) => { if (!v.src) v.src = v.dataset.src!; else if (v.error) v.load(); v.muted = true; v.play().catch(() => {}); }, wake = () => { if (!document.hidden) on.forEach((v) => { if (v.paused) play(v); }); };
  const seen = new IntersectionObserver((l) => { for (const e of l) { const v = e.target.querySelector('video')!; if (e.isIntersecting) { on.add(v); play(v); } else { on.delete(v); v.pause(); } } }, { threshold: .05 });
  for (const f of cards) { const v = f.querySelector('video')!; v.addEventListener('playing', () => tries.delete(v), { signal }); v.addEventListener('error', () => { const n = (tries.get(v) ?? 0) + 1; tries.set(v, n); if (n < 5) setTimeout(() => { if (on.has(v) && !signal.aborted) play(v); }, n * 700); }, { signal }); }
  document.addEventListener('visibilitychange', wake, { signal }); for (const t of ['pageshow', 'focus', 'online', 'pointerdown']) addEventListener(t, wake, { signal, passive: true });
  for (const f of cards) {
    const li = f.closest('li')!, cap = li.querySelector('.cap'); near.observe(li); seen.observe(li); hang(f, mo, signal); if (!mo) continue;
    // a card is laid down like a print: it comes in small, turned and leaning back, from the left and the right in turn. Its picture settles inside the frame, from the bottom edge so no button is ever cut, the words follow one by one, and it leans away as it leaves
    const side = cards.indexOf(f) % 2 ? 1 : -1, wide = innerWidth > 760 ? 1 : .5, bits = [...li.querySelectorAll('h3, .cap p, .tags li')];
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: li, start: 'top bottom', end: 'bottom top', scrub: .5 } });
    tl.fromTo(f, { scale: .55, xPercent: 16 * side * wide, rotation: 9 * side * wide, rotationX: 38, opacity: 0, transformPerspective: 1300, transformOrigin: '50% 100%' }, { scale: 1, xPercent: 0, rotation: 0, rotationX: 0, duration: .44, ease: 'power1.out' }, 0).to(f, { opacity: 1, duration: .16 }, 0)
      .fromTo(f.querySelector('video'), { scale: 1.1, transformOrigin: '50% 100%' }, { scale: 1, duration: .5, ease: 'power1.out' }, 0)
      .fromTo(bits, { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: .13, stagger: .022, ease: 'power2.out' }, .27)
      .to(f, { scale: .74, rotationX: -26, rotation: -3 * side * wide, yPercent: 6, opacity: 0, duration: .22, ease: 'power1.in' }, .78).to(cap, { y: -40, opacity: 0, duration: .16, ease: 'power1.in' }, .82);
  }
  signal.addEventListener('abort', () => { near.disconnect(); seen.disconnect(); cards.forEach((c) => c.querySelector('video')!.pause()); });
}
/** The tag that hangs from the pointer. It trails a little, swings with the speed of the hand and always stays whole inside the film. */
function hang(f: HTMLElement, mo: boolean, signal: AbortSignal) {
  if (!matchMedia('(hover: hover)').matches) return;
  const tag = f.querySelector<HTMLElement>('.tag')!, d = mo ? .45 : 0, x = gsap.quickTo(tag, 'x', { duration: d, ease: 'power3' }), y = gsap.quickTo(tag, 'y', { duration: d, ease: 'power3' }), turn = gsap.quickTo(tag, 'rotation', { duration: .6, ease: 'power2' });
  let px = 0, still = 0; gsap.set(tag, { transformOrigin: '50% 0%' });
  const at = (e: PointerEvent) => {
    const r = f.getBoundingClientRect(), k = r.width / f.offsetWidth || 1, w = tag.offsetWidth / 2 + 16, h = tag.offsetHeight + 16;
    return [gsap.utils.clamp(w, f.offsetWidth - w, (e.clientX - r.left) / k) - tag.offsetWidth / 2, gsap.utils.clamp(16, f.offsetHeight - h, (e.clientY - r.top) / k + 18)];
  };
  f.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; const [a, b] = at(e); px = e.clientX; x(a, a); y(b, b); f.classList.add('on'); }, { signal });
  f.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const [a, b] = at(e); x(a); y(b); if (!mo) return; turn(gsap.utils.clamp(-16, 16, (px - e.clientX) * .9)); px = e.clientX; clearTimeout(still); still = window.setTimeout(() => turn(0), 70); }, { signal });
  f.addEventListener('pointerleave', () => { f.classList.remove('on'); clearTimeout(still); turn(0); }, { signal });
}
