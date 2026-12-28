/** A torn outline as a clip-path. Percent along the edge, pixels into the paper, so it fits any size. */
export function torn(seed: number, sides = 'tb', deep = 5, n = 46) {
  let s = seed * 7919 + 13; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); r();
  const edge = (on: boolean, m: number) => { let d = deep / 2; return Array.from({ length: on ? m + 1 : 2 }, (_, i) => { d = Math.max(0, Math.min(deep, d + (r() - .5) * deep * .95)); return [i === 0 ? 0 : i === (on ? m : 1) ? 100 : (i + (r() - .5) * .8) / m * 100, on ? d : 0]; }); };
  const f = (x: number) => +x.toFixed(2), P: string[] = [];
  edge(sides.includes('t'), n).forEach(([a, d]) => P.push(`${f(a)}% ${f(d)}px`)); edge(sides.includes('r'), n).forEach(([a, d]) => P.push(`calc(100% - ${f(d)}px) ${f(a)}%`));
  edge(sides.includes('b'), n).reverse().forEach(([a, d]) => P.push(`${f(a)}% calc(100% - ${f(d)}px)`)); edge(sides.includes('l'), n).reverse().forEach(([a, d]) => P.push(`${f(d)}px ${f(a)}%`));
  return `polygon(${P.join(',')})`;
}
