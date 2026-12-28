import { createHash, createHmac } from "node:crypto";
// src/scripts/ink.ts
/** its own subject for every email, or Gmail stacks them all in one conversation */
const subject = (name) => `${name || "Someone"} left you a doodle (${new Intl.DateTimeFormat("en-GB", {
	timeZone: "Asia/Kolkata",
	day: "numeric",
	month: "short",
	hour: "numeric",
	minute: "2-digit",
	second: "2-digit",
	hour12: true
}).format(/* @__PURE__ */ new Date())})`;
// server/box.ts
const PLACE = "doodles/";
const dir = () => process.env.VERCEL ? "" : process.env.DOODLE_DIR || "";
const hasBox = () => !!(dir() || process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
async function keep(name, link) {
	if (!hasBox()) return false;
	const at = Date.now(), id = `${1e13 - at}-${crypto.randomUUID().slice(0, 8)}`, text = JSON.stringify({
		name,
		at,
		link
	});
	try {
		if (dir()) {
			const fs = await import("node:fs/promises");
			await fs.mkdir(dir(), { recursive: true });
			await fs.writeFile(`${dir()}/${id}.json`, text);
			return true;
		}
		const { put } = await import("@vercel/blob");
		await put(`${PLACE}${id}.json`, text, {
			access: "private",
			addRandomSuffix: false,
			contentType: "application/json"
		});
		return true;
	} catch (e) {
		console.error("box: not kept", e instanceof Error ? e.name : "");
		return false;
	}
}
// server/door.ts
/** Who may open the box. There is no password: a link that only works for a while is emailed to Drashti's own address and nowhere else. Opening it signs that browser in for 30 days. */
const secret = () => process.env.DOODLE_SECRET || process.env.RESEND_API_KEY || "";
const sign = (kind, until) => createHmac("sha256", createHash("sha256").update(`doodle box ${secret()}`).digest()).update(`${kind} ${until}`).digest("base64url");
/** kind: 'in' for the emailed link, 'me' for the signed-in browser. One can't be used as the other */
const pass = (kind, ms) => {
	const until = String(Date.now() + ms);
	return `${until}.${sign(kind, until)}`;
};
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
const clean = (v, n) => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n) : "";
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
// server/doodle.ts
/** POST /api/doodle: a drawing from the sheet at the end of every page, emailed to Drashti as a picture. It is kept in the private box (box.ts) and emailed through Resend. `mailed: false` tells the page to send the email through FormSubmit instead. */
const perPerson = brake([4, 6e4], [25, 36e5]);
const everyone = brake([90, 36e5]);
async function POST(request) {
	if (!ours(request)) return reply({ error: "origin" }, 403);
	if (!ready() && !hasBox()) return reply({ error: "off" }, 503);
	let b = null;
	try {
		const raw = await request.text();
		if (raw.length < 4e6) b = JSON.parse(raw);
	} catch {}
	if (!b || b.trap || typeof b.png !== "string" || !/^iVBORw0KGgo[A-Za-z0-9+/]+=*$/.test(b.png)) return reply({ error: "picture" }, 400);
	if (perPerson(request.headers.get("x-real-ip") ?? "someone") || everyone("all")) return reply({ error: "slow down" }, 429);
	const name = clean(b.name, 60) || "Someone", code = typeof b.link === "string" && /^[\w-]{1,9000}$/.test(b.link) ? b.link : "";
	const kept = !!code && await keep(name, code), from = request.headers.get("origin");
	const mailed = await send("Portfolio doodle", subject(name), `${name} drew something for you. The picture is attached.${kept && ready() ? `\n\nAll your doodles, only for you. This link works for a day, so don’t forward this email:\n${home(request)}/doodles#in=${pass("in", 864e5)}` : code ? `\n\nWatch it being drawn:\n${from}/doodle#${code}` : ""}`, void 0, [{
		filename: "doodle.png",
		content: b.png
	}]);
	return reply(kept || mailed ? {
		ok: true,
		mailed
	} : { error: "mail" }, kept || mailed ? 200 : 502);
}
export { POST };
