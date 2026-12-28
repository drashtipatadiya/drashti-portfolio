/** /api/doodles: Drashti's private doodle history. GET gives the doodles, only to a signed-in browser. POST {do: 'mail' | 'in' | 'out'} is the way in and out. */
import { hasBox, look } from './box'; import { card, good, hasDoor, home, inside, pass } from './door'; import { brake, ours, reply, send } from './mail';
const mails = brake([1, 30_000], [4, 3_600_000]), everyone = brake([12, 3_600_000]), tries = brake([10, 60_000]), who = (r: Request) => r.headers.get('x-real-ip') ?? 'someone';
export async function GET(request: Request) {
  if (!hasDoor()) return reply({ error: 'off' }, 503); if (!inside(request)) return reply({ error: 'locked' }, 401);
  const q = new URL(request.url, 'http://x').searchParams; if (q.has('me')) return reply({ ok: true }); if (!hasBox()) return reply({ list: [] });
  try { const after = q.get('after') ?? ''; return reply(await look(/^[\w=+/-]{1,2000}$/.test(after) ? after : undefined)); } catch (e) { console.error('doodles', e instanceof Error ? e.name : ''); return reply({ error: 'box' }, 502); }
}
export async function POST(request: Request) {
  if (!ours(request)) return reply({ error: 'origin' }, 403); if (!hasDoor()) return reply({ error: 'off' }, 503);
  let b: { do?: unknown; pass?: unknown } | null = null; try { const t = await request.text(); if (t.length < 500) b = JSON.parse(t); } catch { /* not ours */ }
  const give = (on: boolean) => { const r = reply({ ok: true }); r.headers.set('set-cookie', card(request, on)); return r; };
  if (b?.do === 'out') return give(false);
  if (b?.do === 'in') return tries(who(request)) ? reply({ error: 'slow down' }, 429) : good('in', b.pass) ? give(true) : reply({ error: 'old' }, 401);
  if (b?.do !== 'mail') return reply({ error: 'what' }, 400); if (mails(who(request)) || everyone('all')) return reply({ error: 'slow down' }, 429);
  const ok = await send('Portfolio', 'Open your doodles', `Here is the link to your doodle history. It works for 15 minutes:\n\n${home(request)}/doodles#in=${pass('in', 15 * 60_000)}\n\nIf you didn’t ask for this, you can ignore it. Don’t forward it: whoever opens it can see your doodles.`);
  return reply(ok ? { ok } : { error: 'mail' }, ok ? 200 : 502);
}
