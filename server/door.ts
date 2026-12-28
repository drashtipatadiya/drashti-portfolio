/** Who may open the box. There is no password: a link that only works for a while is emailed to Drashti's own address and nowhere else. Opening it signs that browser in for 30 days. */
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
const secret = () => (process.env.DOODLE_SECRET || process.env.RESEND_API_KEY || ''), COOKIE = 'doodles';
export const hasDoor = () => !!process.env.RESEND_API_KEY;
const sign = (kind: string, until: string) => createHmac('sha256', createHash('sha256').update(`doodle box ${secret()}`).digest()).update(`${kind} ${until}`).digest('base64url');
/** kind: 'in' for the emailed link, 'me' for the signed-in browser. One can't be used as the other */
export const pass = (kind: 'in' | 'me', ms: number) => { const until = String(Date.now() + ms); return `${until}.${sign(kind, until)}`; };
export function good(kind: 'in' | 'me', text: unknown) {
  if (!secret() || typeof text !== 'string') return false; const m = /^(\d{13})\.([\w-]{43})$/.exec(text); if (!m || Number(m[1]) < Date.now()) return false;
  const a = Buffer.from(m[2]), b = Buffer.from(sign(kind, m[1])); return a.length === b.length && timingSafeEqual(a, b);
}
export const inside = (r: Request) => good('me', new RegExp(`(?:^|; )${COOKIE}=([^;]+)`).exec(r.headers.get('cookie') ?? '')?.[1]);
export const card = (r: Request, on: boolean) => `${COOKIE}=${on ? pass('me', 30 * 864e5) : ''}; Path=/api; Max-Age=${on ? 30 * 86400 : 0}; HttpOnly; SameSite=Strict${(r.headers.get('origin') ?? '').startsWith('http:') ? '' : '; Secure'}`;
/** the link always points at the real site, whatever the request says */
export const home = (r: Request) => (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : r.headers.get('origin'));
