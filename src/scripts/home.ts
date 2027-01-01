import { gsap } from 'gsap'; import { Draggable } from 'gsap/Draggable'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import { hero } from './hero';
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T & HTMLElement>(s)!, $$ = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
export function home(mo: boolean, signal: AbortSignal) {
  if (mo) hero(signal);
  // the fortune teller folds itself shut, then opens one flap at a time
  const t = $('[data-teller]'), flaps = [...t.querySelectorAll('button')], D = mo ? .7 : 0; const open = (b: HTMLElement, on: boolean) => { b.setAttribute('aria-expanded', String(on)); if (on) b.parentElement!.style.zIndex = '3'; gsap.to(b, { rotationX: on ? 176 : 0, scaleY: on ? .28 : 1, /* folded back short, so it never covers the words around the card */ duration: D, ease: on ? 'back.out(1.2)' : 'power2.inOut', onComplete: () => { if (!on) b.parentElement!.style.zIndex = ''; } }); };
  flaps.forEach((b) => b.addEventListener('click', () => { const was = b.getAttribute('aria-expanded') === 'true'; flaps.forEach((o) => { if (o !== b) open(o, false); }); open(b, !was); }, { signal }));
  if (mo) { gsap.set(flaps, { rotationX: 176, scaleY: .28 }); gsap.timeline({ scrollTrigger: { trigger: t, start: 'top 68%' } }).fromTo(t, { rotation: 0 }, { rotation: 360, duration: 1.7, ease: 'power2.inOut' }).to(flaps, { rotationX: 0, scaleY: 1, duration: .5, stagger: .22, ease: 'power2.inOut' }, .3).to(t, { scale: .9, duration: .14, yoyo: true, repeat: 3, ease: 'sine.inOut' }); }
  if (mo) { desk(signal); photos(signal); }
  post(mo, signal);
}
function desk(signal: AbortSignal) {
  const li = $$('.say-steps li'), slips = $$('.slip'), keep = $('.keep'), pen = $('.pencil'), rough = $$('.keep .rough path'), c = () => keep.offsetWidth; const bar = $<HTMLInputElement>('[data-act=desk]'); let drag = false; bar.addEventListener('input', () => { const s = tl.scrollTrigger!, k = +bar.value / 1000; drag = true; bar.style.setProperty('--at', String(k)); dispatchEvent(new CustomEvent('jump', { detail: s.start + (s.end - s.start) * k })); }, { signal }); for (const e of ['change', 'pointerup']) bar.addEventListener(e, () => { drag = false; }, { signal }); const on = (n: number) => li.forEach((e, i) => e.classList.toggle('on', i === n)); on(0);
  const tl: gsap.core.Timeline = gsap.timeline({ defaults: { ease: 'power2.out' }, onUpdate: () => { const t = tl.time(); on(t < 3 ? 0 : t < 5.4 ? 1 : t < 8 ? 2 : t < 10.4 ? 3 : 4); }, scrollTrigger: { trigger: '.pin', start: 'top top', end: '+=420%', pin: true, scrub: .6, invalidateOnRefresh: true, onUpdate: () => { const k = tl.scrollTrigger?.progress ?? 0; if (!drag) { bar.value = String(k * 1000); bar.style.setProperty('--at', String(k)); } } } });
  gsap.set('.keep .clean rect', { opacity: 0 }); gsap.set(['.loop', '.marks'], { opacity: 1 }); gsap.set('.loop path, .marks path, .ring path', { drawSVG: '0%' }); gsap.set('.graph', { x: () => innerWidth, rotation: 14 });
  // 1. sketch: the pencil and the line move together
  tl.from(keep, { y: () => innerHeight * .8, rotation: -26, duration: .8 }, 0).from('.cup', { x: 300, y: -200, duration: .8 }, 0).from(pen, { x: 500, y: 300, rotation: 60, duration: .5 }, .4);
  const at = (p: SVGPathElement, f: number) => { const q = p.getPointAtLength(p.getTotalLength() * f), k = c() / 100; return { x: (q.x - 50) * k, y: (q.y - 75) * k }; };
  let t = .9; rough.forEach((e) => { const p = e as unknown as SVGPathElement, o = { f: 0 }, d = Math.max(.1, p.getTotalLength() / 620); tl.fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: d, ease: 'none' }, t).to(o, { f: 1, duration: d, ease: 'none', onUpdate: () => { const q = at(p, o.f); gsap.set(pen, { x: q.x, y: q.y, rotation: -38 + Math.sin(o.f * 22) * 5 }); } }, t); t += d + .02; });
  tl.to(pen, { x: 700, y: 260, rotation: 30, duration: .7, ease: 'power2.in' }, 2.9);
  // 2. many: dealt out like cards
  const spot = (i: number) => { const w = $('.table').clientWidth, h = $('.table').clientHeight, col = i % 5, row = i < 5 ? 0 : 1, k = Math.min((w - c()) / 4, c() * 1.12); return { x: (col - 2) * k, y: (row ? 1 : -1) * Math.min(h / 2 - c() * .62, c() * .86) }; };
  slips.forEach((s, i) => { gsap.set(s, { rotation: 0, scale: .9 }); tl.to(s, { x: () => spot(i).x, y: () => spot(i).y, rotation: (i * 47 % 17) - 8, duration: .55, ease: 'back.out(1.2)' }, 3.2 + i * .13); }); tl.to(keep, { scale: 1.06, duration: .3 }, 3.1).to('.cup', { x: 60, y: -14, rotation: 24, duration: .5, ease: 'power1.inOut' }, 3.4).to('.ring path', { drawSVG: '100%', duration: .5 }, 3.4);
  // 3. keep one: ring it, crumple the rest
  tl.to('.loop path', { drawSVG: '100%', duration: .7, ease: 'power1.inOut' }, 5.5);
  slips.forEach((s, i) => { const at = 6.2 + (i * 7 % 10) * .1; tl.to(s, { clipPath: 'polygon(22% 30%, 40% 24%, 62% 27%, 80% 34%, 84% 50%, 76% 66%, 58% 74%, 38% 72%, 20% 64%, 16% 47%)', scale: .62, rotation: '+=80', '--cr': 1, duration: .4, ease: 'power2.in' }, at).to(s.querySelector('svg'), { opacity: .3, scaleX: .6, skewX: 30, duration: .4 }, at).to(s, { y: () => innerHeight, x: `+=${(i * 31 % 90) - 45}`, rotation: '+=160', duration: .6, ease: 'power2.in' }, at + .34); });
  // 4. on the grid: lines give way to blocks, one snap at a time
  tl.to('.loop', { opacity: 0, duration: .3 }, 8).to('.graph', { x: 0, rotation: 0, duration: .7, ease: 'power3.out' }, 8).to(keep, { rotation: 0, scale: 1, duration: .4 }, 8.2).to('.keep .rough', { opacity: 0, duration: 1 }, 8.8);
  $$('.keep .clean rect').forEach((r, i) => tl.fromTo(r, { opacity: 0, x: i % 2 ? 14 : -14, y: -7, rotation: i % 2 ? 7 : -6, transformOrigin: '50% 50%' }, { opacity: 1, x: 0, y: 0, rotation: 0, duration: .24, ease: 'back.out(2.5)' }, 8.8 + i * .2));
  // 5. people: one thing hurts, it gets fixed, then ticks
  tl.fromTo('.marks path:first-child', { drawSVG: '0%' }, { drawSVG: '100%', duration: .5 }, 10.5).to('.keep .btn', { attr: { width: 80 }, duration: .35, ease: 'back.out(3)' }, 11.1).to('.marks path:first-child', { opacity: 0, duration: .25 }, 11.4); $$('.marks path:not(:first-child)').forEach((p, i) => tl.fromTo(p, { drawSVG: '0%' }, { drawSVG: '100%', duration: .2, ease: 'none' }, 11.6 + i * .2)); tl.to({}, { duration: .5 });
}
function photos(signal: AbortSignal) {
  const pile = $('[data-pile]'), f = [...pile.children] as HTMLElement[]; let z = 20, shown = false;
  // Capture the CSS layout before the entrance animation or a drag changes it.
  const origins = f.map(el => ({
    x: gsap.getProperty(el, 'x') as number,
    y: gsap.getProperty(el, 'y') as number,
    rotation: gsap.getProperty(el, 'rotation') as number,
    zIndex: el.style.zIndex
  }));
  const tidy = $<HTMLButtonElement>('[data-act="tidy"]');
  const reset = $('[data-reset-photo]');
  const moved = new Set<HTMLElement>();
  const updateReset = () => {
    reset.style.visibility = moved.size ? 'visible' : 'hidden';
  };
  tidy.addEventListener('click', () => {
    moved.clear();
    updateReset();
    z = 20;
    f.forEach((el, i) => {
      const { zIndex, ...position } = origins[i];
      const drag = Draggable.get(el);
      drag?.tween?.kill();
      gsap.killTweensOf(el);
      el.style.zIndex = zIndex;
      gsap.to(el, {
        ...position, scale: 1, duration: .65, delay: i * .05, ease: 'back.out(1.2)',
        onComplete: () => { drag?.update(); }
      });
    });
  }, { signal });
  ScrollTrigger.create({ trigger: pile, start: 'top 72%', onEnter: () => { if (shown) return; shown = true; gsap.from(f, { y: -innerHeight * .8, x: (i) => (i - 1.5) * 260, rotation: (i) => (i % 2 ? 90 : -110), duration: .8, stagger: { each: .13, from: 'end' }, ease: 'power3.out' }); gsap.fromTo(f.map((x) => x.querySelector('img')), { filter: 'brightness(2.6) contrast(.2) saturate(0)' }, { filter: 'brightness(1) contrast(1) saturate(1)', duration: 2.6, delay: .7, stagger: .1, ease: 'power1.inOut', clearProps: 'filter' }); } });
  f.forEach((el, i) => {
    let px = 0;
    const track = () => {
      const x = Number(gsap.getProperty(el, 'x')), y = Number(gsap.getProperty(el, 'y'));
      if (Math.hypot(x - origins[i].x, y - origins[i].y) > 1) moved.add(el);
      else moved.delete(el);
      updateReset();
    };
    const d = Draggable.create(el, { zIndexBoost: false, type: 'x,y', inertia: true, bounds: { minX: -innerWidth * .3, maxX: innerWidth * .45, minY: -190, maxY: 190 }, edgeResistance: .7, allowNativeTouchScrolling: true, onDragStart() { el.style.zIndex = String(++z); }, onPress() { px = this.x; gsap.to(el, { scale: 1.05, duration: .2 }); }, onThrowComplete: track, onDrag() { track(); gsap.to(el, { rotation: gsap.utils.clamp(-16, 16, (this.x - px) * 1.4), duration: .4 }); px = this.x; }, onRelease() { gsap.to(el, { scale: 1, duration: .35, ease: 'back.out(2)' }); } })[0]; signal.addEventListener('abort', () => d.kill()); });
}
/** The letter is really sent first (FormSubmit, straight to the inbox). Then it slides in, the flap shuts, a stamp lands, and the closed envelope stays with a thank you. */
function post(mo: boolean, signal: AbortSignal) {
  const form = $<HTMLFormElement>('.mail'), letter = $('.letter'), flap = $('.flap'), env = $('.env'), said = $('[data-said]'), sent = $('.sent'), b = $<HTMLButtonElement>('.mail [type=submit]'); let busy = false, done = false;
  if (mo) gsap.from(letter, { y: env.offsetHeight * .42, ease: 'none', scrollTrigger: { trigger: env, start: 'top 98%', end: 'top 52%', scrub: .5 } });
  const D = mo ? 1 : 0, close = () => { const y = -letter.offsetTop + 12, k = (env.offsetHeight - 24) / letter.offsetHeight; form.classList.add('done'); letter.inert = form.noValidate = true;
    gsap.timeline({ onComplete: () => { busy = false; done = true; b.textContent = 'Write another'; } }).to(letter, { y: -14, duration: .18 * D, ease: 'power1.out' }).to(letter, { y, scaleY: k, transformOrigin: '50% 0', duration: .6 * D, ease: 'power2.in' }).set(flap, { zIndex: 5 }).set(letter, { opacity: 0 }).fromTo(flap, { rotationX: 180 }, { rotationX: 0, duration: .5 * D, ease: 'power2.inOut' }).to(env, { /* not the form: a moved form would drag the envelope into the black layer */ y: -90, duration: .6 * D, ease: 'power3.inOut' }, '<')
      .fromTo('.tick', { opacity: 0, scale: 2.4, rotation: 30 }, { opacity: 1, scale: 1, rotation: 4, duration: .24 * D, ease: 'power3.in' }).to(env, { scale: .97, duration: .08 * D, yoyo: true, repeat: 1 }).fromTo(sent, { opacity: 0, y: 18, rotation: -5 }, { opacity: 1, y: 0, rotation: -2, duration: .5 * D, ease: 'back.out(2)' }, '<'); };
  const open = () => { done = false; busy = true; b.textContent = 'Post it'; said.textContent = ''; letter.inert = form.noValidate = false; form.classList.remove('done');
    gsap.timeline({ onComplete: () => { busy = false; gsap.set([letter, flap, '.tick', env, b, sent], { clearProps: 'all' }); $('#msg').focus({ preventScroll: true }); } }).to([sent, '.tick'], { opacity: 0, duration: .2 * D }).to(flap, { rotationX: 180, duration: .4 * D, ease: 'power2.inOut' }, '<').set(flap, { zIndex: 0 }).set(letter, { opacity: 1 }).to(letter, { y: 0, scaleY: 1, duration: .6 * D, ease: 'back.out(1.1)' }).to(env, { y: 0, duration: .5 * D, ease: 'power3.inOut' }, '<'); };
  form.addEventListener('submit', async (e) => { e.preventDefault(); if (busy) return; if (done) return open();
    const fields = [$('#who'), $('#msg'), $('#mail')] as (HTMLInputElement | HTMLTextAreaElement)[];
    for (const field of fields) {
      if (!field.value.replace(/[\p{White_Space}\p{Default_Ignorable_Code_Point}\p{Cc}]/gu, '')) field.value = '';
    }
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    for (const field of fields) data.set(field.name, field.value.trim());
    busy = true; b.textContent = 'Posting…'; said.textContent = ''; let ok = false;
    // our own function answers in about a second; FormSubmit is slow and only steps in when that one is down
    try { const r = await fetch('/api/letter', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.fromEntries(data)), signal: AbortSignal.timeout(12000) });
      if (r.status === 400) { busy = false; b.textContent = 'Post it'; said.textContent = 'Please check your name, message and email.'; return; }
      ok = r.ok && (await r.json()).ok === true; } catch { /* the next line tries another way */ }
    if (!ok) try { const r = await fetch(`https://formsubmit.co/ajax/${form.dataset.mail}`, { method: 'POST', headers: { accept: 'application/json' }, body: data, signal: AbortSignal.timeout(90000) }), j = await r.json().catch(() => ({})); ok = r.ok && String(j.success) === 'true'; } catch { /* no connection: the letter stays on the card */ }
    if (signal.aborted) return; if (ok) { said.textContent = 'Sent! Thank you, I’ll reply soon.'; sent.querySelector('span')!.textContent = name.value.trim().split(/\s+/)[0].slice(0, 18); form.reset(); $<HTMLInputElement>('.mail [name=topic]').value = 'Not picked'; b.textContent = 'Posted'; return close(); }
    busy = false; b.textContent = 'Post it'; said.innerHTML = `It didn’t go through, but your letter is still here. Try again, or write to <a href="mailto:${form.dataset.mail}">${form.dataset.mail}</a>.`; if (mo) gsap.fromTo(env, { x: -9 }, { x: 0, duration: .5, ease: 'elastic.out(1.2, .3)' }); }, { signal });
}
