// Cloudflare Worker for vascarta.com. Static files in dist/ are served directly;
// this only runs for paths with no matching file, i.e. the contact form endpoint
// and 404s.

interface Env {
	ASSETS: { fetch(request: Request): Promise<Response> };
	/** Where form submissions are delivered (set in wrangler.jsonc). */
	CONTACT_TO: string;
	/** Verified Postmark sender, e.g. "Vascarta Website <website@vascarta.com>". */
	CONTACT_FROM: string;
	/** Secrets: `wrangler secret put` in production, .dev.vars locally. */
	POSTMARK_TOKEN: string;
	TURNSTILE_SECRET: string;
}

// Keep in sync with the <select> in src/components/ContactForm.astro.
const TOPICS = ['Partnering', 'Scientific collaboration', 'Media', 'Corporate development', 'Other'];

const LIMITS = { name: 200, email: 254, phone: 40, message: 5000 };

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		if (url.pathname === '/api/contact') {
			if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
			return handleContact(request, env);
		}
		return env.ASSETS.fetch(request);
	},
};

async function handleContact(request: Request, env: Env): Promise<Response> {
	const wantsJson = request.headers.get('Accept')?.includes('application/json');
	const reply = (ok: boolean, message: string, status: number) =>
		wantsJson
			? Response.json({ ok, message }, { status })
			: Response.redirect(new URL(ok ? '/thank-you/' : '/contact-us/?error=1#contact-form', request.url), 303);

	let form: FormData;
	try {
		form = await request.formData();
	} catch {
		return reply(false, 'Sorry, we couldn’t read that submission. Please try again.', 400);
	}
	const field = (key: keyof typeof LIMITS | 'topic' | 'hp_ref' | 'cf-turnstile-response') => String(form.get(key) ?? '').trim();

	// Honeypot: real visitors never see this field. Pretend success so bots don't retry.
	if (field('hp_ref')) {
		console.warn('Honeypot filled; submission dropped.');
		return reply(true, 'Thank you.', 200);
	}

	const data = {
		name: field('name'),
		email: field('email'),
		phone: field('phone'),
		topic: field('topic'),
		message: field('message'),
	};
	if (!data.name || !data.email || !data.message) return reply(false, 'Please fill in your name, email and message.', 400);
	if (String(form.get('agree') ?? '') !== 'yes') return reply(false, 'Please agree to the Terms of Use and Privacy Policy.', 400);
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return reply(false, 'Please enter a valid email address.', 400);
	for (const [key, max] of Object.entries(LIMITS)) {
		if (data[key as keyof typeof LIMITS].length > max) return reply(false, `Your ${key} is too long.`, 400);
	}
	if (!TOPICS.includes(data.topic)) data.topic = 'Other';

	if (!env.POSTMARK_TOKEN || !env.TURNSTILE_SECRET || !env.CONTACT_TO || !env.CONTACT_FROM) {
		console.error('Contact form is missing configuration (POSTMARK_TOKEN, TURNSTILE_SECRET, CONTACT_TO or CONTACT_FROM).');
		return reply(false, 'The contact form isn’t available right now. Please email us instead.', 500);
	}

	const ip = request.headers.get('CF-Connecting-IP');
	const human = await verifyTurnstile(field('cf-turnstile-response'), ip, env.TURNSTILE_SECRET);
	if (!human) return reply(false, 'We couldn’t verify you’re human. Please try again.', 400);

	const sent = await sendEmail(data, { formUrl: `${new URL(request.url).host}/contact-us/`, ip }, env);
	if (!sent) return reply(false, 'Sorry, your message couldn’t be sent. Please try again or email us directly.', 502);

	return reply(true, 'Thank you. Your message has been sent.', 200);
}

async function verifyTurnstile(token: string, ip: string | null, secret: string): Promise<boolean> {
	if (!token) return false;
	const body = new FormData();
	body.append('secret', secret);
	body.append('response', token);
	if (ip) body.append('remoteip', ip);
	const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
	const result = (await res.json()) as { success: boolean; 'error-codes'?: string[] };
	if (!result.success) console.warn('Turnstile rejected a submission:', result['error-codes']);
	return result.success;
}

type Submission = { name: string; email: string; phone: string; topic: string; message: string };
/** Where the submission came from, for the trace line at the bottom of the email. */
type Origin = { formUrl: string; ip: string | null };

async function sendEmail(data: Submission, origin: Origin, env: Env): Promise<boolean> {
	// Strip characters that could break a From/Reply-To display name.
	const displayName = data.name.replace(/["\r\n<>]/g, '');
	// Show the visitor's name as the sender, sent from the verified address in CONTACT_FROM.
	const fromAddress = env.CONTACT_FROM.match(/<([^>]+)>/)?.[1] ?? env.CONTACT_FROM;
	const details: [string, string][] = [
		['Contact', `${data.name} <${data.email}>`],
		...(data.phone ? [['Phone', data.phone] as [string, string]] : []),
		['Topic', data.topic],
		// The visitor had to tick the required consent box; the worker rejects submissions without it.
		['Agreed to Terms of Use and Privacy Policy', `Yes (${new Date().toISOString().replace('T', ' ').slice(0, 19)} UTC)`],
	];
	const footer = [
		`This message was sent from the contact form on ${origin.formUrl}. Replies will be sent to the originator (${data.email}).`,
		origin.ip ?? '',
	];

	const text = [
		'Website Contact',
		'',
		...details.map(([k, v]) => `${k}: ${v}`),
		'Message:',
		data.message,
		'',
		'_'.repeat(54),
		...footer,
	].join('\n');

	const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.45;color:#1a1a1a">
<h1 style="margin:0 0 16px;font-size:28px">Website Contact</h1>
${details
	.map(([k, v]) =>
		k === 'Contact'
			? `<b>Contact:</b> ${escapeHtml(data.name)} &lt;<a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a>&gt;<br>`
			: `<b>${k}:</b> ${escapeHtml(v)}<br>`,
	)
	.join('\n')}
<b>Message:</b>
<div style="white-space:pre-wrap;margin-top:4px">${escapeHtml(data.message)}</div>
<hr style="margin:32px 0 6px;border:0;border-top:1px solid #999;width:400px;max-width:100%;text-align:left">
<div style="font-size:11px;color:#333">This message was sent from the contact form on <a href="https://${escapeHtml(origin.formUrl)}">${escapeHtml(origin.formUrl)}</a>. Replies will be sent to the originator (<a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a>).<br>${escapeHtml(origin.ip ?? '')}</div>
</div>`;

	const res = await fetch('https://api.postmarkapp.com/email', {
		method: 'POST',
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
			'X-Postmark-Server-Token': env.POSTMARK_TOKEN,
		},
		body: JSON.stringify({
			From: `"${displayName}" <${fromAddress}>`,
			To: env.CONTACT_TO,
			ReplyTo: `"${displayName}" <${data.email}>`,
			Subject: `Website inquiry: ${data.topic} from ${displayName}`,
			TextBody: text,
			HtmlBody: html,
			MessageStream: 'outbound',
			Tag: 'contact-form',
		}),
	});
	if (!res.ok) console.error('Postmark error', res.status, await res.text());
	else console.log('Postmark accepted', ((await res.json()) as { MessageID?: string }).MessageID);
	return res.ok;
}

function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
