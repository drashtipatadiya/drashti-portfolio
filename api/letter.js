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
// server/letter.ts
/** POST /api/letter: the letter from the contact section, emailed to Drashti through Resend. Answering that email writes back to the visitor.
Needs RESEND_API_KEY; when this one fails the page sends the letter through FormSubmit instead. */
const perPerson = brake([3, 6e4], [12, 36e5]);
const everyone = brake([60, 36e5]);
async function POST(request) {
	if (!ours(request)) return reply({ error: "origin" }, 403);
	if (!ready()) return reply({ error: "off" }, 503);
	let b = null;
	try {
		const raw = await request.text();
		if (raw.length < 6e4) b = JSON.parse(raw);
	} catch {}
	if (!b || typeof b !== "object" || b._honey) return reply({ error: "letter" }, 400);
	const name = clean(b.name, 80), topic = clean(b.topic, 60), email = clean(b.email, 200), message = typeof b.message === "string" ? b.message.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, 8e3) : "";
	if (!name || !message || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return reply({ error: "letter" }, 400);
	if (perPerson(request.headers.get("x-real-ip") ?? "someone") || everyone("all")) return reply({ error: "slow down" }, 429);
	const ok = await send("Portfolio letter", `${name} wrote you a letter (${(/* @__PURE__ */ new Date()).toLocaleString("en-GB", {
		day: "numeric",
		month: "short",
		hour: "numeric",
		minute: "2-digit",
		second: "2-digit",
		hour12: true,
		timeZone: "Asia/Kolkata"
	})})`, `${message}\n\n\nFrom: ${name}\nEmail: ${email}${topic && topic !== "Not picked" ? `\nAbout: ${topic}` : ""}\n\nPress Reply to write back to them.`, email);
	return reply(ok ? { ok: true } : { error: "mail" }, ok ? 200 : 502);
}
export { POST };
