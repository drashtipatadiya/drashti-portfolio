/** Every project picture acts out its own story, over and over, while it is on screen. */
import { gsap } from 'gsap';
const COLOURS = ['#8a0000', '#7a1c93', '#1b5fae'], SPOTS = [[327, 125], [338.7, 124.4], [303.4, 126.3], [315.2, 125.8]];
type All = (scr: string, s: string) => SVGElement[];
/** a finger comes in, presses, and leaves a ring */
const press = (tl: gsap.core.Timeline, g: SVGElement[], x: number, y: number, at: number | string) => { const w = g.map((e) => e.querySelector('.wave')!); tl.fromTo(g, { x: x + 34, y: y + 56, opacity: 0, scale: 1.35 }, { x, y, opacity: 1, duration: .55, ease: 'power3.out' }, at).to(g, { scale: .8, duration: .13, ease: 'power2.in' }).to(g, { scale: 1.1, duration: .3, ease: 'back.out(3)' }).fromTo(w, { scale: 1, opacity: .7 }, { scale: 2.3, opacity: 0, duration: .55, ease: 'power2.out' }, '<').to(g, { opacity: 0, duration: .25 }, '<.25'); };
const poke = (tl: gsap.core.Timeline, e: SVGElement[], at: string) => tl.to(e, { scale: .95, transformOrigin: '50% 50%', duration: .12, yoyo: true, repeat: 1 }, at);
const plays: Record<string, (tl: gsap.core.Timeline, q: All) => void> = {
  // find it, book it, plug in
  ev(tl, q) {
    const way = q('map', '.way'), pin = q('map', '.pin'), card = q('map', '.card'), slot = q('time', '.slot'), lamp = q('hello', '.lamp'), flow = q('hello', '.flow'), aura = q('hello', '.aura'), beam = q('hello', '.beam');
    gsap.fromTo(q('map', '.here'), { scale: .8, opacity: .45, transformOrigin: '50% 50%' }, { scale: 2.3, opacity: 0, duration: 1.8, repeat: -1, ease: 'power1.out' });
    tl.set([...way, ...card], { drawSVG: '0%' }).set(pin, { scale: 0 }).set(slot, { opacity: 0, x: 0, y: 0 }).set([...aura, ...beam], { opacity: 0 }).set(flow, { drawSVG: '0% 0%', opacity: 1 }).set(lamp, { opacity: .25 });
    press(tl, q('map', '.tap'), 201, 132, .3); tl.to(pin, { scale: 1.25, duration: .55, ease: 'back.out(2.6)' }, '<').to(way, { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' }, '<.2').to(card, { drawSVG: '100%', duration: .7, ease: 'power2.inOut' }, '-=.4');
    press(tl, q('time', '.tap'), 142, 300, '-=.1'); tl.set(slot, { x: 88.5 }, '<').fromTo(slot, { opacity: 0, scale: .7, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2.5)' }, '<');
    press(tl, q('time', '.tap'), 170, 573, '+=.15'); poke(tl, q('time', '.next'), '<-.1');
    tl.to(lamp, { opacity: 1, duration: .5, ease: 'power2.out' }, '-=.2').to(aura, { opacity: .35, duration: .4 }, '<'); for (let i = 0; i < 5; i++) tl.fromTo(flow, { drawSVG: '0% 0%' }, { keyframes: [{ drawSVG: '0% 38%', duration: .22, ease: 'none' }, { drawSVG: '62% 100%', duration: .32, ease: 'none' }, { drawSVG: '100% 100%', duration: .2, ease: 'none' }] }).to(lamp, { opacity: i % 2 ? 1 : .7, duration: .7, ease: 'sine.inOut' }, '<').to(beam, { opacity: Math.min(1, .25 + i * .2), duration: .7, ease: 'sine.inOut' }, '<');
    tl.to(beam, { opacity: .35, duration: .09, yoyo: true, repeat: 3 }).to({}, { duration: 1.3 }).to([...way, ...card], { opacity: 0, duration: .5 }).to(pin, { scale: 0, duration: .35, ease: 'back.in(2)' }, '<').to(slot, { opacity: 0, duration: .4 }, '<').to([...beam, ...aura], { opacity: 0, duration: .7 }, '<').to(lamp, { opacity: .25, duration: .7 }, '<').set([...way, ...card], { opacity: 1, drawSVG: '0%' });
  },
  // a haircut, a salon near you, a chair
  veloura(tl, q) {
    const pick = q('home', '.pick'), best = q('home', '.best'), drop = q('look', '.drop'), love = q('salon', '.love'), heart = q('salon', '.heart'), bits = q('salon', '.bit');
    tl.set([...pick, ...best, ...love, ...heart, ...bits], { opacity: 0 }).set(drop, { scale: 0 });
    press(tl, q('home', '.tap'), 36, 194, .3); tl.fromTo(pick, { opacity: 0, scale: .8, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(3)' }, '<');
    tl.fromTo(drop, { scale: 0, y: -40 }, { scale: 1, y: 0, duration: .7, ease: 'bounce.out', stagger: .2 }, '-=.1').fromTo(best, { opacity: 0 }, { opacity: 1, duration: .3 }, '-=.5').fromTo(best, { scale: 1.05, transformOrigin: '50% 50%' }, { scale: 1, duration: .5, ease: 'back.out(3)' }, '<');
    press(tl, q('look', '.tap'), 60, 112, '+=.1'); tl.to(drop[0], { scale: 1.3, duration: .4, ease: 'back.out(3)' }, '<');
    press(tl, q('salon', '.tap'), 253, 314, '+=.1'); tl.fromTo(love, { opacity: .5, scale: .6, transformOrigin: '50% 50%' }, { opacity: 0, scale: 1.7, duration: .6 }, '<').set([...heart, ...bits], { opacity: 1 }, '<').fromTo(heart, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .6, ease: 'elastic.out(1.2, .4)' }, '<').fromTo(bits, { x: 0, y: 0, scale: 1 }, { x: (i) => Math.cos(i * .897) * 34, y: (i) => Math.sin(i * .897) * 34, scale: 0, duration: .7, ease: 'power2.out' }, '<');
    press(tl, q('salon', '.tap'), 170, 592, '+=.2'); poke(tl, q('salon', '.next'), '<-.1'); tl.to({}, { duration: 2 }).to([...pick, ...best, ...heart], { opacity: 0, duration: .4 }).to(drop, { scale: 0, duration: .3, stagger: .06, ease: 'back.in(2)' }, '<');
  },
  // the words write themselves, and the page tries on other colours
  craftresume(tl, q) {
    const word = q('front', '.typed')[0] as SVGTextElement, caret = q('front', '.caret')[0], ring = q('front', '.ring'), tone = q('front', '.tone'), frame = q('pages', '.chosen'), all = word.getAttribute('data-text')!; gsap.fromTo(caret, { opacity: 1 }, { opacity: 0, duration: .01, repeat: -1, repeatDelay: .45, yoyo: true });
    const n = { v: 0 }, show = () => { word.textContent = all.slice(0, Math.round(n.v)) || '\u200b'; caret.setAttribute('x', String(247.6 + (n.v ? word.getComputedTextLength() : 0))); };
    tl.set(tone, { opacity: 0 }).set(ring, { x: 0, y: 0 }).set(frame, { x: 0 }).to(q('front', '.next'), { scale: .9, transformOrigin: '50% 50%', duration: .14, yoyo: true, repeat: 1 }, .3).fromTo(n, { v: 0 }, { v: all.length, duration: 2.2, ease: 'none', onUpdate: show, onStart: show }, .6).to(frame, { x: 124, duration: .8, ease: 'power3.inOut' }, 1.2);
    COLOURS.forEach((c, i) => tl.to(ring, { x: SPOTS[i][0] - 315.2, y: SPOTS[i][1] - 125.8, duration: .45, ease: 'power3.inOut' }, i ? '+=.75' : '+=.2').set(tone, { fill: c }, '-=.12').to(tone, { opacity: 1, duration: .3 }, '<')); tl.to(ring, { x: 0, y: 0, duration: .45, ease: 'power3.inOut' }, '+=.75').to(tone, { opacity: 0, duration: .3 }, '-=.12').to(frame, { x: 0, duration: .8, ease: 'power3.inOut' }, '<').to({}, { duration: .6 });
  },
  // the beans get moving
  roast(tl, q) {
    const cup = q('front', '.cup'), cool = q('back', '.cool'), go = q('back', '.go'), bean = q('front', '.bean');
    for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, at = i * .74; tl.to(cup, { y: -9, rotation: 5 * s, svgOrigin: '66 380', duration: .37, ease: 'power2.out' }, at).to(cup, { y: 0, rotation: 2 * s, duration: .37, ease: 'power2.in' }, at + .37).to(cool, { rotation: 4 * s, y: -2, svgOrigin: '206 182', duration: .74, ease: 'sine.inOut' }, at).to(go, { x: 5 * s, y: -4, rotation: 5 * s, svgOrigin: '206 418', duration: .37, ease: 'power2.out' }, at).to(go, { y: 0, duration: .37, ease: 'power2.in' }, at + .37); }
    tl.to(bean, { rotation: 360, svgOrigin: '247 226', duration: 1.5, ease: 'back.inOut(1.5)' }, .74).set(bean, { rotation: 0 }).to([...cup, ...cool, ...go], { rotation: 0, x: 0, duration: .37 }, 2.96);
  },
};
export function live(signal: AbortSignal) {
  const eye = new IntersectionObserver((l) => { for (const e of l) { const tl = on.get(e.target); if (tl) { if (e.isIntersecting) tl.forEach((t) => t.play()); else tl.forEach((t) => t.pause()); } } }, { threshold: .15 }), on = new Map<Element, gsap.core.Animation[]>();
  for (const p of document.querySelectorAll<HTMLElement>('[data-pop]')) { const id = p.dataset.id!, play = plays[id]; if (!play) continue; const q: All = (scr, s) => [...p.querySelectorAll<SVGElement>(`.real [data-scr="${scr}"] ${s}`)]; const first = new Set(gsap.globalTimeline.getChildren(true, true, true));
    const tl = gsap.timeline({ repeat: -1, repeatDelay: .5, delay: 1.9, paused: true }); play(tl, q); const more = (gsap.globalTimeline.getChildren(false, true, false)).filter((t) => !first.has(t) && t.repeat() === -1);
    // a photo is never quite still
    for (const e of p.querySelectorAll('.photo .in')) more.push(id === 'roast' ? gsap.fromTo(e, { rotation: -1.1, transformOrigin: '50% 0%' }, { rotation: 1.1, duration: 1.48, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true }) : gsap.fromTo(e, { scale: 1.05 }, { scale: 1.11, transformOrigin: '60% 45%', duration: 7, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true }) as gsap.core.Tween);
    more.forEach((t) => t.pause()); on.set(p, [tl, ...more]); eye.observe(p); }
  signal.addEventListener('abort', () => eye.disconnect());
}
