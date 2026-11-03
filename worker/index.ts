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
	const field = (key: keyof typeof LIMITS | 'topic' | 'website' | 'cf-turnstile-response') => String(form.get(key) ?? '').trim();

	// Honeypot: real visitors never see this field. Pretend success so bots don't retry.
	if (field('website')) return reply(true, 'Thank you.', 200);

	const data = {
		name: field('name'),
		email: field('email'),
		phone: field('phone'),
		topic: field('topic'),
		message: field('message'),
	};
	if (!data.name || !data.email || !data.message) return reply(false, 'Please fill in your name, email and message.', 400);
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return reply(false, 'Please enter a valid email address.', 400);
	for (const [key, max] of Object.entries(LIMITS)) {
		if (data[key as keyof typeof LIMITS].length > max) return reply(false, `Your ${key} is too long.`, 400);
	}
	if (!TOPICS.includes(data.topic)) data.topic = 'Other';

	if (!env.POSTMARK_TOKEN || !env.TURNSTILE_SECRET || !env.CONTACT_TO || !env.CONTACT_FROM) {
		console.error('Contact form is missing configuration (POSTMARK_TOKEN, TURNSTILE_SECRET, CONTACT_TO or CONTACT_FROM).');
		return reply(false, 'The contact form isn’t available right now. Please email us instead.', 500);
	}

	const human = await verifyTurnstile(field('cf-turnstile-response'), request.headers.get('CF-Connecting-IP'), env.TURNSTILE_SECRET);
	if (!human) return reply(false, 'We couldn’t verify you’re human. Please try again.', 400);

	const sent = await sendEmail(data, env);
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

async function sendEmail(data: Submission, env: Env): Promise<boolean> {
	// Strip characters that could break the Reply-To display name.
	const displayName = data.name.replace(/["\r\n<>]/g, '');
	const rows: [string, string][] = [
		['Name', data.name],
		['Email', data.email],
		['Phone', data.phone || '—'],
		['Topic', data.topic],
	];
	const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${data.message}\n`;
	const html = `<table cellpadding="4">${rows
		.map(([k, v]) => `<tr><th align="left">${k}</th><td>${escapeHtml(v)}</td></tr>`)
		.join('')}</table><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`;

	const res = await fetch('https://api.postmarkapp.com/email', {
		method: 'POST',
		headers: {
			Accept: 'application/json',
			'Content-Type': 'application/json',
			'X-Postmark-Server-Token': env.POSTMARK_TOKEN,
		},
		body: JSON.stringify({
			From: env.CONTACT_FROM,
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
	return res.ok;
}

function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
