/** POST /api/ask: the portfolio assistant. The whole knowledge base (a few pages) goes to Claude with the whole chat, so nothing is matched by keywords.
    Needs ANTHROPIC_API_KEY (Vercel project settings, or .env on your own computer). It never reaches the browser.
    Answers stream as one JSON object per line: {t: text} … {go: page} {done: true}, or {error}. */
import Anthropic from '@anthropic-ai/sdk';
import { pages } from '../src/data/know'; import { SYSTEM, splitter } from './brain'; import { brake, clean, ours, reply, send } from './mail';
const MODEL = 'claude-opus-5-6';
const WORDS = 500, TURNS = 21;
const perPerson = brake([8, 60_000], [60, 3_600_000]), everyone = brake([400, 3_600_000]);
type Turn = { role: 'user' | 'assistant'; content: string };
/** the chat as the browser remembers it: turns that alternate and end with a question. Anything else is refused */
function read(v: unknown): Turn[] | null {
  const l = (v as { talk?: unknown } | null)?.talk; if (!Array.isArray(l) || !l.length || l.length > TURNS || l.length % 2 === 0) return null;
  const out: Turn[] = []; for (const [i, m] of l.entries()) { const role = i % 2 ? 'assistant' : 'user', text = typeof m?.text === 'string' ? m.text.replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim() : ''; if (m?.role !== role || !text || text.length > (i % 2 ? 2500 : WORDS)) return null; out.push({ role, content: text }); }
  return out;
}
export async function POST(request: Request) {
  if (!ours(request)) return reply({ error: 'origin' }, 403);
  let body, talk: Turn[] | null; try { const raw = await request.text(); body = raw.length < 40_000 ? JSON.parse(raw) : null; talk = read(body); } catch { talk = null; } if (!talk) return reply({ error: 'question' }, 400);
  if (!process.env.ANTHROPIC_API_KEY) return reply({ error: 'off' }, 503);
  if (perPerson(request.headers.get('x-real-ip') ?? 'someone') || everyone('all')) return reply({ error: 'slow down' }, 429);
  const messages = talk, visit = clean(body.visit, 8).replace(/[^A-Z0-9]/gi, ''), at = pages.includes(body.page) ? String(body.page) : '/', enc = new TextEncoder(), stop = new AbortController(); request.signal?.addEventListener('abort', () => stop.abort());
  return new Response(new ReadableStream({
    async start(c) {
      const put = (o: object) => { try { c.enqueue(enc.encode(`${JSON.stringify(o)}\n`)); } catch { /* the visitor left */ } }; let answer = '';
      try {
        const s = new Anthropic({ timeout: 30_000, maxRetries: 1 }).beta.messages.stream({
          model: MODEL, max_tokens: 1500, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default', output_config: { effort: 'low' }, messages,
          // the long part is cached; the short part changes and comes after it
          system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }, { type: 'text', text: `Today is ${new Date().toISOString().slice(0, 10)}. The visitor is on the page ${at}.` }],
        }, { signal: stop.signal });
        const part = splitter((t) => put({ t })); for await (const e of s) if (e.type === 'content_block_delta' && e.delta.type === 'text_delta') part.add(e.delta.text);
        const m = await s.finalMessage(), out = part.end(); answer = out.answer;
        console.log('ask', JSON.stringify({ in: m.usage.input_tokens, cached: m.usage.cache_read_input_tokens, wrote: m.usage.cache_creation_input_tokens, out: m.usage.output_tokens, stop: m.stop_reason }));
        if (!answer || !['end_turn', 'max_tokens'].includes(m.stop_reason ?? '')) { answer = ''; put({ error: 'no answer' }); } else { if (out.go) put({ go: out.go }); put({ done: true }); }
      } catch (e) {
        if (stop.signal.aborted) { /* the visitor left */ } else if (e instanceof Anthropic.AuthenticationError) console.error('ask: the API key was refused'); else if (e instanceof Anthropic.RateLimitError) console.error('ask: rate limited'); else if (e instanceof Anthropic.APIError) console.error('ask: API error', e.status, e.message); else console.error('ask: failed', e instanceof Error ? e.name : '');
        put({ error: 'no answer' });
      }
      await send('Portfolio chat', `Portfolio chat ${visit || 'new'}`, `Page: ${at}\n\nThey asked:\n${messages.at(-1)!.content}\n\nThe assistant said:\n${answer || '(it could not answer)'}`);
      try { c.close(); } catch { /* already closed */ }
    },
    cancel() { stop.abort(); },
  }), { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } });
}
