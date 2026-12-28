/** Sends one plain email to Drashti through Resend. Needs RESEND_API_KEY in the Vercel project settings; CHAT_TO changes the inbox.
    The resend.dev sender only delivers to the address the Resend account was opened with, so open it with that same address. */
import { site } from '../src/data/site';
export const ready = () => !!process.env.RESEND_API_KEY;
export const clean = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n) : '');
export async function send(name: string, subject: string, text: string, back?: string, attachments?: { filename: string; content: string }[]) {
  if (!ready()) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(8000), headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: `${name} <onboarding@resend.dev>`, to: [process.env.CHAT_TO || site.email], subject, text, ...(back && { reply_to: back }), ...(attachments && { attachments }) }) });
    if (!r.ok) console.error('mail: not sent', r.status); return r.ok;
  } catch (e) { console.error('mail: not sent', e instanceof Error ? e.name : ''); return false; }
}
/** only this website may call, and nobody too often */
export const ours = (request: Request) => { const from = request.headers.get('origin'), host = request.headers.get('x-forwarded-host') ?? request.headers.get('host'); return !!from && URL.canParse(from) && new URL(from).host === host; };
/** a light brake for each running copy of the function. The real ceiling is the spend limit in the Claude Console */
export function brake(...rules: [max: number, ms: number][]) { const seen = new Map<string, number[]>(), longest = Math.max(...rules.map((r) => r[1])); return (who: string) => { const now = Date.now(), l = (seen.get(who) ?? []).filter((t) => now - t < longest); if (rules.some(([max, ms]) => l.filter((t) => now - t < ms).length >= max)) return true; l.push(now); if (seen.size > 5000) seen.clear(); seen.set(who, l); return false; }; }
export const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
