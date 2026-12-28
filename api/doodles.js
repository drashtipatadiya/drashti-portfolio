import { createHash, createHmac, timingSafeEqual } from "node:crypto";
// server/box.ts
const PLACE = "doodles/";
const dir = () => process.env.VERCEL ? "" : process.env.DOODLE_DIR || "";
const hasBox = () => !!(dir() || process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const read = (text, id) => {
	try {
		const o = JSON.parse(text);
		return {
			id,
			name: String(o.name),
			at: Number(o.at),
			link: String(o.link)
		};
	} catch {
		return null;
	}
};
async function look(after, limit = 24) {
	if (dir()) {
		const fs = await import("node:fs/promises"), all = (await fs.readdir(dir()).catch(() => [])).sort(), from = Number(after) || 0, some = all.slice(from, from + limit);
		return {
			list: (await Promise.all(some.map(async (f) => read(await fs.readFile(`${dir()}/${f}`, "utf8"), f.slice(0, -5))))).filter((x) => !!x),
			next: from + limit < all.length ? String(from + limit) : void 0
		};
	}
	const { list, get } = await import("@vercel/blob"), page = await list({
		prefix: PLACE,
		limit,
		cursor: after
	});
	return {
		list: (await Promise.all(page.blobs.map(async (b) => {
			const r = await get(b.pathname, { access: "private" });
			return r?.statusCode === 200 ? read(await new Response(r.stream).text(), b.pathname.slice(8, -5)) : null;
		}))).filter((x) => !!x),
		next: page.hasMore ? page.cursor : void 0
	};
}
// server/door.ts
/** Who may open the box. There is no password: a link that only works for a while is emailed to Drashti's own address and nowhere else. Opening it signs that browser in for 30 days. */
const secret = () => process.env.DOODLE_SECRET || process.env.RESEND_API_KEY || "";
const COOKIE = "doodles";
const hasDoor = () => !!process.env.RESEND_API_KEY;
const sign = (kind, until) => createHmac("sha256", createHash("sha256").update(`doodle box ${secret()}`).digest()).update(`${kind} ${until}`).digest("base64url");
/** kind: 'in' for the emailed link, 'me' for the signed-in browser. One can't be used as the other */
const pass = (kind, ms) => {
	const until = String(Date.now() + ms);
	return `${until}.${sign(kind, until)}`;
};
function good(kind, text) {
	if (!secret() || typeof text !== "string") return false;
	const m = /^(\d{13})\.([\w-]{43})$/.exec(text);
	if (!m || Number(m[1]) < Date.now()) return false;
	const a = Buffer.from(m[2]), b = Buffer.from(sign(kind, m[1]));
	return a.length === b.length && timingSafeEqual(a, b);
}
const inside = (r) => good("me", new RegExp(`(?:^|; )${COOKIE}=([^;]+)`).exec(r.headers.get("cookie") ?? "")?.[1]);
const card = (r, on) => `${COOKIE}=${on ? pass("me", 2592e6) : ""}; Path=/api; Max-Age=${on ? 2592e3 : 0}; HttpOnly; SameSite=Strict${(r.headers.get("origin") ?? "").startsWith("http:") ? "" : "; Secure"}`;
/** the link always points at the real site, whatever the request says */
const home = (r) => process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : r.headers.get("origin");
// src/data/site.ts
const site = {
	name: "Drashti Patadiya",
	role: "Product designer",
	email: "drstiipatadiya@gmail.com",
	phone: "+91 70431 21749",
	links: {
		LinkedIn: "https://www.linkedin.com/in/drashtipatadiya/",
		Behance: "https://www.behance.net/drashtipatadiya",
		Dribbble: "https://dribbble.com/drashtipatadiya"
	},
	/** what can be booked. Used on the pages, the résumé and by the assistant */
	services: [
		"Web design",
		"App design",
		"Motion design",
		"Branding",
		"Framer websites"
	],
	open: "Full-time and freelance",
	first: "https://drashtipatadiyaa.framer.website",
	description: "Hi, I’m Drashti, a product designer in India. I build the parts of a product that people never think about, for AI, SaaS and music tech."
};
// server/mail.ts
/** Sends one plain email to Drashti through Resend. Needs RESEND_API_KEY in the Vercel project settings; CHAT_TO changes the inbox.
The resend.dev sender only delivers to the address the Resend account was opened with, so open it with that same address. */
const ready = () => !!process.env.RESEND_API_KEY;
async function send(name, subject, text, back, attachments) {
	if (!ready()) return false;
	try {
		const r = await fetch("https://api.resend.com/emails", {
			method: "POST",
			signal: AbortSignal.timeout(8e3),
			headers: {
				authorization: `Bearer ${process.env.RESEND_API_KEY}`,
				"content-type": "application/json"
			},
			body: JSON.stringify({
				from: `${name} <onboarding@resend.dev>`,
				to: [process.env.CHAT_TO || site.email],
				subject,
				text,
				...back && { reply_to: back },
				...attachments && { attachments }
			})
		});
		if (!r.ok) console.error("mail: not sent", r.status);
		return r.ok;
	} catch (e) {
		console.error("mail: not sent", e instanceof Error ? e.name : "");
		return false;
	}
}
/** only this website may call, and nobody too often */
const ours = (request) => {
	const from = request.headers.get("origin"), host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
	return !!from && URL.canParse(from) && new URL(from).host === host;
};
/** a light brake for each running copy of the function. The real ceiling is the spend limit in the Claude Console */
function brake(...rules) {
	const seen = /* @__PURE__ */ new Map(), longest = Math.max(...rules.map((r) => r[1]));
	return (who) => {
		const now = Date.now(), l = (seen.get(who) ?? []).filter((t) => now - t < longest);
		if (rules.some(([max, ms]) => l.filter((t) => now - t < ms).length >= max)) return true;
		l.push(now);
		if (seen.size > 5e3) seen.clear();
		seen.set(who, l);
		return false;
	};
}
const reply = (body, status = 200) => Response.json(body, {
	status,
	headers: { "cache-control": "no-store" }
});
// server/doodles.ts
/** /api/doodles: Drashti's private doodle history. GET gives the doodles, only to a signed-in browser. POST {do: 'mail' | 'in' | 'out'} is the way in and out. */
const mails = brake([1, 3e4], [4, 36e5]);
const everyone = brake([12, 36e5]);
const tries = brake([10, 6e4]);
const who = (r) => r.headers.get("x-real-ip") ?? "someone";
async function GET(request) {
	if (!hasDoor()) return reply({ error: "off" }, 503);
	if (!inside(request)) return reply({ error: "locked" }, 401);
	const q = new URL(request.url, "http://x").searchParams;
	if (q.has("me")) return reply({ ok: true });
	if (!hasBox()) return reply({ list: [] });
	try {
		const after = q.get("after") ?? "";
		return reply(await look(/^[\w=+/-]{1,2000}$/.test(after) ? after : void 0));
	} catch (e) {
		console.error("doodles", e instanceof Error ? e.name : "");
		return reply({ error: "box" }, 502);
	}
}
async function POST(request) {
	if (!ours(request)) return reply({ error: "origin" }, 403);
	if (!hasDoor()) return reply({ error: "off" }, 503);
	let b = null;
	try {
		const t = await request.text();
		if (t.length < 500) b = JSON.parse(t);
	} catch {}
	const give = (on) => {
		const r = reply({ ok: true });
		r.headers.set("set-cookie", card(request, on));
		return r;
	};
	if (b?.do === "out") return give(false);
	if (b?.do === "in") return tries(who(request)) ? reply({ error: "slow down" }, 429) : good("in", b.pass) ? give(true) : reply({ error: "old" }, 401);
	if (b?.do !== "mail") return reply({ error: "what" }, 400);
	if (mails(who(request)) || everyone("all")) return reply({ error: "slow down" }, 429);
	const ok = await send("Portfolio", "Open your doodles", `Here is the link to your doodle history. It works for 15 minutes:\n\n${home(request)}/doodles#in=${pass("in", 9e5)}\n\nIf you didn’t ask for this, you can ignore it. Don’t forward it: whoever opens it can see your doodles.`);
	return reply(ok ? { ok } : { error: "mail" }, ok ? 200 : 502);
}
export { GET, POST };
