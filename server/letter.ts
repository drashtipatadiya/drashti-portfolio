/** POST /api/letter: the letter from the contact section, emailed to Drashti through Resend. Answering that email writes back to the visitor.
    Needs RESEND_API_KEY; when this one fails the page sends the letter through FormSubmit instead. */
import { brake, clean, ours, ready, reply, send } from './mail';
const perPerson = brake([3, 60_000], [12, 3_600_000]), everyone = brake([60, 3_600_000]);
export async function POST(request: Request) {
  if (!ours(request)) return reply({ error: 'origin' }, 403);
  if (!ready()) return reply({ error: 'off' }, 503);
  let b: Record<string, unknown> | null = null; try { const raw = await request.text(); if (raw.length < 60_000) b = JSON.parse(raw); } catch { /* not ours */ }
  if (!b || typeof b !== 'object' || b._honey) return reply({ error: 'letter' }, 400);
  const name = clean(b.name, 80), topic = clean(b.topic, 60), email = clean(b.email, 200), message = typeof b.message === 'string' ? b.message.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, 8000) : '';
  if (!name || !message || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return reply({ error: 'letter' }, 400);
  if (perPerson(request.headers.get('x-real-ip') ?? 'someone') || everyone('all')) return reply({ error: 'slow down' }, 429);
  const when = new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
  const ok = await send('Portfolio letter', `${name} wrote you a letter (${when})`, `${message}\n\n\nFrom: ${name}\nEmail: ${email}${topic && topic !== 'Not picked' ? `\nAbout: ${topic}` : ''}\n\nPress Reply to write back to them.`, email);
  return reply(ok ? { ok: true } : { error: 'mail' }, ok ? 200 : 502);
}
