import { defineConfig } from 'astro/config';
import { Readable } from 'node:stream';
import { parseEnv } from 'node:util';
import { readFileSync } from 'node:fs';

/** On your own computer there is no Vercel, so `npm run dev` answers /api/ask and /api/doodle itself, with the key from .env */
const api = { name: 'local-api', configureServer(server) {
  for (const name of ['ask', 'letter', 'doodle', 'doodles']) server.middlewares.use(`/api/${name}`, async (q, r) => {
    const get = q.method === 'GET'; if (!get && q.method !== 'POST') { r.statusCode = 405; return r.end(); }
    try { for (const [k, v] of Object.entries(parseEnv(readFileSync('.env', 'utf8')))) if (v) process.env[k] = v; } catch { /* no .env yet */ }
    try {
      const stop = new AbortController(); r.on('close', () => stop.abort()); const on = await server.ssrLoadModule(`/server/${name}.ts`);
      const a = await on[q.method](new Request(`http://${q.headers.host}${q.originalUrl}`, { method: q.method, headers: q.headers, ...(!get && { body: Readable.toWeb(q), duplex: 'half' }), signal: stop.signal }));
      r.writeHead(a.status, Object.fromEntries(a.headers)); for await (const part of a.body) r.write(part); r.end();
    } catch (e) { console.error(`api/${name}`, e.message); if (!r.headersSent) r.statusCode = 500; r.end(); }
  });
} };

export default defineConfig({
  redirects: { '/works': '/#work', '/contact': '/#contact' },
  site: 'https://drashtipatadiya.vercel.app',
  trailingSlash: 'ignore',
  // src/scripts/ahead.ts does this
  prefetch: false,
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  vite: { plugins: [api], build: { chunkSizeWarningLimit: 900 } },
});
