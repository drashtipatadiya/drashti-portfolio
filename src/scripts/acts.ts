/** What the parts inside the sentences do. One small job each. */
import { gsap } from 'gsap';
export function acts(signal: AbortSignal) {
  const o = { signal }, get = <T extends HTMLElement>(a: string) => document.querySelector<T>(`[data-act="${a}"]`), all = (s: string, r: ParentNode = document) => [...r.querySelectorAll<HTMLElement>(s)];
  const click = (a: string, f: (b: HTMLElement) => void) => document.querySelectorAll<HTMLElement>(`button[data-act="${a}"]`).forEach((b) => b.addEventListener('click', () => f(b), o));
  const slide = (a: string, f: (v: number, i: HTMLInputElement) => void) => { const i = get<HTMLInputElement>(a); if (!i) return; const run = () => { const v = +i.value; i.style.setProperty('--at', String((v - +i.min) / (+i.max - +i.min))); f(v, i); }; i.addEventListener('input', run, o); return run; };
  const swap = (e: Element, t: string) => { if (e.textContent === t) return; e.textContent = t; gsap.fromTo(e, { y: 7, rotation: -2, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: .35, ease: 'back.out(2.5)' }); };
  // home: a random flap, never the one that is open
  click('ask', (b) => { const f = all('[data-teller] button'), t = f.filter((x) => x.getAttribute('aria-expanded') !== 'true'); gsap.fromTo('[data-teller]', { rotation: 0 }, { rotation: 360, duration: .8, ease: 'power2.inOut', onComplete: () => gsap.utils.random(t).click() }); swap(b, gsap.utils.random(['again', 'once more', 'keep spinning'].filter((x) => x !== b.textContent))); });
  // home: put the thrown photos back
  click('tidy', (b) => { gsap.to('[data-pile] figure', { x: 0, y: 0, rotation: (i: number) => [-7, 4, 9, -3][i % 4], duration: .7, stagger: .06, ease: 'back.out(1.3)' }); swap(b, 'all done'); setTimeout(() => swap(b, 'put them back'), 2200); });
  // home: the first line of the letter, typed for you
  let typing: gsap.core.Tween | undefined; click('start', (b) => { const m = document.querySelector<HTMLTextAreaElement>('#msg'); if (!m || m.closest('.done')) return; document.querySelector<HTMLInputElement>('.mail [name=topic]')!.value = b.dataset.topic!; const t = b.dataset.text!, s = { n: 0 }; typing?.kill(); typing = gsap.to(s, { n: t.length, duration: t.length * .035, ease: 'none', onUpdate: () => { m.value = t.slice(0, Math.round(s.n)); } }); });
  // about: the photo starts as a drawing, once, by itself
  const drawn = document.querySelector<HTMLElement>('.drawn'); if (drawn) gsap.fromTo(drawn, { '--cut': '0%' }, { '--cut': '100%', duration: 2.4, delay: 1, ease: 'power2.inOut' });
  // about: the slider is the font weight, as on the first screen. Room is kept for the tallest setting, so nothing below moves
  const heavy = document.querySelector<HTMLElement>('.heavy'); if (heavy) { slide('weight', (v) => heavy.style.setProperty('--w', String(v))); const room = () => { const now = heavy.style.getPropertyValue('--w'); heavy.style.minHeight = ''; let h = 0; for (const w of [200, 400, 600, 800]) { heavy.style.setProperty('--w', String(w)); h = Math.max(h, heavy.offsetHeight); } heavy.style.setProperty('--w', now || '400'); heavy.style.minHeight = `${h}px`; }; document.fonts.ready.then(room); addEventListener('resize', room, o); }
  // the focus ring is for the keyboard, not for a drag with the mouse
  all('input.rg').forEach((r) => { r.addEventListener('pointerdown', () => { r.dataset.mouse = ''; }, o); r.addEventListener('blur', () => { delete r.dataset.mouse; }, o); r.addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End|Tab)/.test(e.key)) delete r.dataset.mouse; }, o); });
  // about: everything on the desk jumps
  click('shake', () => { gsap.timeline().to('.dymo li', { y: () => gsap.utils.random(-46, -14), rotation: () => gsap.utils.random(-24, 24), duration: .26, ease: 'power2.out', stagger: { each: .012, from: 'random' } }).to('.dymo li', { y: 0, rotation: () => gsap.utils.random(-3, 3), duration: .55, ease: 'bounce.out', stagger: { each: .012, from: 'random' } }); });
  // EV Finder: charge it
  const say = document.querySelector('[data-say]'), out = document.querySelector('[data-out]');
  slide('battery', (v, i) => { out!.textContent = `${v}%`; i.style.setProperty('--pc', v < 25 ? '#cf3f22' : v < 70 ? '#e39a00' : '#119a48'); swap(say!, v < 25 ? 'Time to find a charger.' : v < 70 ? 'Enough to get home.' : v < 100 ? 'Nearly there.' : 'Charged. Off you go.'); })?.();
  // EV Finder: what happens when the station is full, and when it isn't
  click('free', (b) => { const on = b.textContent !== 'free', f = b.closest('[data-fork]')!, [a, z] = [f.querySelector('[data-yes]')!, f.querySelector('[data-no]')!]; swap(b, on ? 'free' : 'not free'); const [show, hide] = on ? [a, z] : [z, a]; show.removeAttribute('aria-hidden'); hide.setAttribute('aria-hidden', 'true'); gsap.fromTo(show.children, { y: -34, rotation: () => gsap.utils.random(-9, 9), opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: .5, stagger: .07, ease: 'back.out(1.8)', overwrite: true }); });
  // Veloura: three taps, no more
  let tap = 0; click('book', (b) => {  tap = (tap + 1) % 4; swap(b, ['pick a salon', 'pick a time', 'book it', 'again'][tap]); swap(say!, ['Three taps to go.', 'Two taps to go.', 'One more.', 'Done. See you there.'][tap]); });
  // Craftresume: help with the words
  let word = 0; click('words', (b) => { word = (word + 1) % 4; swap(say!, ['“I did some stuff.”', '“I designed some stuff.”', '“I designed a booking app.”', '“I designed a booking app you finish in three taps.”'][word]); swap(b, ['find better words', 'better', 'even better', 'start over'][word]); });
  // Roast: from light to dark
  slide('roast', (v, i) => { const c = ['#061c43', '#f0ad07', '#6e3512'][v]; i.style.setProperty('--pc', c); swap(say!, ['Light, in navy.', 'Medium, in yellow.', 'Dark, in brown.'][v]); })?.();
  // résumé: the ten second version
  click('skim', (b) => { const on = !b.dataset.on; if (on) b.dataset.on = '1'; else delete b.dataset.on; swap(b, on ? 'back to normal' : 'highlight the best bits'); const cv = document.querySelector('.cv')!; cv.classList.toggle('skim', on); if (on) gsap.fromTo('.cv mark', { '--m': '0%' }, { '--m': '100%', duration: .45, stagger: .12, ease: 'power1.inOut' }); });
}
