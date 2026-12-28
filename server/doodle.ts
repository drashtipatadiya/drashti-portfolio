/** POST /api/doodle: a drawing from the sheet at the end of every page, emailed to Drashti as a picture. Needs RESEND_API_KEY; without it the page uses FormSubmit instead. */
import { subject } from '../src/scripts/ink';
import { brake, clean, ours, ready, reply, send } from './mail';
const perPerson = brake([4, 60_000], [25, 3_600_000]), everyone = brake([90, 3_600_000]);
export async function POST(request: Request) {
  if (!ours(request)) return reply({ error: 'origin' }, 403);
  if (!ready()) return reply({ error: 'off' }, 503);
  let b: { name?: unknown; link?: unknown; png?: unknown; trap?: unknown } | null = null; try { const raw = await request.text(); if (raw.length < 4_000_000) b = JSON.parse(raw); } catch { /* not ours */ }
  // a real PNG in base64, and a link that only holds a drawing
  if (!b || b.trap || typeof b.png !== 'string' || !/^iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(b.png)) return reply({ error: 'picture' }, 400);
  if (perPerson(request.headers.get('x-real-ip') ?? 'someone') || everyone('all')) return reply({ error: 'slow down' }, 429);
  const name = clean(b.name, 60) || 'Someone', code = typeof b.link === 'string' && /^[\w-]{1,9000}$/.test(b.link) ? b.link : '';
  const ok = await send('Portfolio doodle', subject(name), `${name} drew something for you. The picture is attached.${code ? `\n\nWatch it being drawn:\n${request.headers.get('origin')}/doodle#${code}` : ''}`, undefined, [{ filename: 'doodle.png', content: b.png }]);
  return reply(ok ? { ok } : { error: 'mail' }, ok ? 200 : 502);
}
