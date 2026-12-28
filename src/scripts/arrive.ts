/** After a page change: the headline rises word by word, the rest of the first screen comes up quietly behind it. */
const EASE = 'cubic-bezier(.2, .8, .2, 1)';
/** true once the visitor has moved from one page to another: the big entrances are only for the first page */
export const came = { inside: false };
export function arrive() {
  came.inside = true;
  if (document.body.dataset.page === 'home' || !document.documentElement.classList.contains('mo')) return; const h = document.querySelector<HTMLElement>('main h1'); if (!h) return;
  const texts: Text[] = [], walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT, (n) => (n.parentElement!.closest('.pt, svg') || !n.textContent!.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)); while (walk.nextNode()) texts.push(walk.currentNode as Text);
  const words: HTMLElement[] = []; for (const t of texts) { const f = document.createDocumentFragment(); for (const w of t.data.split(/(\s+)/)) { if (!w.trim()) { f.append(w); continue; } const o = document.createElement('span'), i = document.createElement('i'); o.className = 'wd'; i.textContent = w; o.append(i); f.append(o); words.push(o); } t.replaceWith(f); }
  const runs = words.map((w, k) => w.firstElementChild!.animate({ transform: ['translateY(115%)', 'none'] }, { duration: 620, delay: 170 + k * 38, easing: EASE, fill: 'backwards' }));
  // afterwards the words go back to being plain text
  Promise.allSettled(runs.map((r) => r.finished)).then(() => { for (const w of words) if (w.isConnected) w.replaceWith(w.textContent!); h.normalize(); });
  // everything around the headline, nearest first. A project card is left alone, it travels over from the page before
  const rest = [...h.querySelectorAll<HTMLElement>('.pt')]; for (let e: Element = h; e.id !== 'main' && e.parentElement; e = e.parentElement) rest.push(...[...e.parentElement.children].filter((x): x is HTMLElement => x !== e && !x.matches('.pop')));
  rest.forEach((e, k) => e.animate({ opacity: [0, 1] }, { duration: 420, delay: 250 + Math.min(k, 6) * 45, easing: 'ease-out', fill: 'backwards' }));
}
