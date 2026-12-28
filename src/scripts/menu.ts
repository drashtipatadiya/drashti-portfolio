/** On a phone the four links live on a sheet that opens out of the hamburger. While it is open nothing behind it can be reached or scrolled. */
export function menu(hold: (still: boolean) => void, signal: AbortSignal) {
  const top = document.querySelector<HTMLElement>('.top')!, b = top.querySelector<HTMLButtonElement>('.burger')!, nav = top.querySelector<HTMLElement>('nav')!, o = { signal }; let open = false;
  const set = (to: boolean) => { if (open === to) return; open = to; top.classList.toggle('open', to); if (to) top.classList.remove('away'); b.setAttribute('aria-expanded', String(to)); b.setAttribute('aria-label', to ? 'Close menu' : 'Menu'); document.querySelectorAll<HTMLElement>('main, .helper, .crew').forEach((e) => { e.inert = to; }); hold(to); };
  b.addEventListener('click', () => set(!open), o);
  nav.addEventListener('click', (e) => { const a = (e.target as Element).closest('a'); if (a) { set(false); a.blur(); } }, o);
  top.querySelector('.mark')!.addEventListener('click', () => set(false), o);
  // Escape closes the sheet first, before it means anything else on the page
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { e.stopImmediatePropagation(); set(false); b.focus(); } }, { capture: true, signal });
  matchMedia('(max-width: 760px)').addEventListener('change', (e) => { if (!e.matches) set(false); }, o);
}
