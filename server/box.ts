/** The box every doodle is kept in: private Vercel Blob storage, connected to the project. On your own computer it can be a folder (DOODLE_DIR).
    One small file per doodle, holding the drawing itself. Newest first, because names start with a number that counts down. */
export type Kept = { id: string; name: string; at: number; link: string };
const PLACE = 'doodles/', dir = () => (process.env.VERCEL ? '' : process.env.DOODLE_DIR || '');
export const hasBox = () => !!(dir() || process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const read = (text: string, id: string): Kept | null => { try { const o = JSON.parse(text); return { id, name: String(o.name), at: Number(o.at), link: String(o.link) }; } catch { return null; } };
export async function keep(name: string, link: string): Promise<boolean> {
  if (!hasBox()) return false; const at = Date.now(), id = `${1e13 - at}-${crypto.randomUUID().slice(0, 8)}`, text = JSON.stringify({ name, at, link });
  try {
    if (dir()) { const fs = await import('node:fs/promises'); await fs.mkdir(dir(), { recursive: true }); await fs.writeFile(`${dir()}/${id}.json`, text); return true; }
    const { put } = await import('@vercel/blob'); await put(`${PLACE}${id}.json`, text, { access: 'private', addRandomSuffix: false, contentType: 'application/json' }); return true;
  } catch (e) { console.error('box: not kept', e instanceof Error ? e.name : ''); return false; }
}
export async function look(after?: string, limit = 24): Promise<{ list: Kept[]; next?: string }> {
  if (dir()) { const fs = await import('node:fs/promises'), all = (await fs.readdir(dir()).catch(() => [] as string[])).sort(), from = Number(after) || 0, some = all.slice(from, from + limit); return { list: (await Promise.all(some.map(async (f) => read(await fs.readFile(`${dir()}/${f}`, 'utf8'), f.slice(0, -5))))).filter((x) => !!x), next: from + limit < all.length ? String(from + limit) : undefined }; }
  const { list, get } = await import('@vercel/blob'), page = await list({ prefix: PLACE, limit, cursor: after });
  const got = await Promise.all(page.blobs.map(async (b) => { const r = await get(b.pathname, { access: 'private' }); return r?.statusCode === 200 ? read(await new Response(r.stream).text(), b.pathname.slice(PLACE.length, -5)) : null; }));
  return { list: got.filter((x) => !!x), next: page.hasMore ? page.cursor : undefined };
}
