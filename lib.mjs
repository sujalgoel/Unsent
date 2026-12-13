// Gmail over the official REST API, for every linked account. Read + draft ONLY.
//
// Auth: your own Google Cloud OAuth client (Desktop app), scope gmail.modify = read,
// label, create/update drafts. It cannot send without the gmail.send scope, and
// nothing here calls /send, so a draft is the most this can ever do.
//
// Secrets live outside the repo, per machine:
//   ~/.config/gmail/client.json            OAuth client (installed app)
//   ~/.config/gmail/accounts/<email>.json  {email, refresh_token}
//   ~/.config/gmail/activity.log           every draft created/updated
import {
	readFileSync,
	readdirSync,
	writeFileSync,
	mkdirSync,
	appendFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { join, basename } from 'node:path';

export const DIR = join(homedir(), '.config', 'gmail');
export const ACCOUNTS_DIR = join(DIR, 'accounts');
export const SCOPE = 'https://www.googleapis.com/auth/gmail.modify';
const API = 'https://gmail.googleapis.com/gmail/v1/users/me';

export function client() {
	const raw = JSON.parse(readFileSync(join(DIR, 'client.json'), 'utf8'));
	const c = raw.installed ?? raw.web ?? raw;
	return { id: c.client_id, secret: c.client_secret };
}

export function accounts() {
	try {
		return readdirSync(ACCOUNTS_DIR)
			.filter((f) => f.endsWith('.json'))
			.map((f) => JSON.parse(readFileSync(join(ACCOUNTS_DIR, f), 'utf8')))
			.sort((a, b) => a.email.localeCompare(b.email));
	} catch {
		return [];
	}
}

export function saveAccount(email, refresh_token) {
	mkdirSync(ACCOUNTS_DIR, { recursive: true, mode: 0o700 });
	writeFileSync(
		join(ACCOUNTS_DIR, `${email}.json`),
		JSON.stringify({ email, refresh_token }, null, 1),
		{ mode: 0o600 },
	);
}

export function log(line) {
	appendFileSync(
		join(DIR, 'activity.log'),
		`[${new Date().toISOString()}] ${line}\n`,
		{ mode: 0o600 },
	);
}

// "work" -> work.name@gmail.com (a unique part of the address); the exact address also works
export function resolveAccount(name) {
	const all = accounts();
	if (!all.length)
		throw new Error('No Gmail accounts linked. Run: gmail link');
	if (!name)
		throw new Error(
			`Say which account: ${all.map((a) => a.email).join(', ')}`,
		);
	const n = name.toLowerCase().trim();
	const hit =
		all.find((a) => a.email === n) ??
		all.filter((a) => a.email.includes(n));
	if (hit && !Array.isArray(hit)) return hit;
	if (hit.length === 1) return hit[0];
	throw new Error(
		hit.length
			? `"${name}" matches several accounts: ${hit.map((a) => a.email).join(', ')}`
			: `No linked account matches "${name}". Linked: ${all.map((a) => a.email).join(', ')}`,
	);
}

const tokens = new Map(); // email -> {token, exp}
export async function accessToken(acct) {
	const t = tokens.get(acct.email);
	if (t && t.exp > Date.now() + 60_000) return t.token;
	const c = client();
	const r = await fetch('https://oauth2.googleapis.com/token', {
		method: 'POST',
		headers: { 'content-type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({
			client_id: c.id,
			client_secret: c.secret,
			refresh_token: acct.refresh_token,
			grant_type: 'refresh_token',
		}),
	});
	const j = await r.json();
	if (!j.access_token)
		throw new Error(
			`${acct.email}: login no longer valid (${j.error ?? r.status}). Re-link it: gmail link ${acct.email}`,
		);
	tokens.set(acct.email, {
		token: j.access_token,
		exp: Date.now() + j.expires_in * 1000,
	});
	return j.access_token;
}

export async function gmail(acct, path, { method = 'GET', query, body } = {}) {
	if (/\/send\b/.test(path))
		throw new Error('Sending is not allowed. Drafts only.');
	const url = `${API}${path}${query ? `?${new URLSearchParams(query)}` : ''}`;
	const r = await fetch(url, {
		method,
		headers: {
			authorization: `Bearer ${await accessToken(acct)}`,
			...(body ? { 'content-type': 'application/json' } : {}),
		},
		body: body ? JSON.stringify(body) : undefined,
	});
	if (!r.ok)
		throw new Error(
			`${acct.email} ${method} ${path}: ${r.status} ${(await r.text()).slice(0, 300)}`,
		);
	return r.status === 204 ? {} : r.json();
}

// ---------- reading ----------
const b64url = (s) =>
	Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
export const header = (msg, name) =>
	(msg.payload?.headers ?? []).find(
		(h) => h.name.toLowerCase() === name.toLowerCase(),
	)?.value ?? '';

function htmlToText(h) {
	return h
		.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<\/(p|div|tr|li|h\d)>/gi, '\n')
		.replace(/<[^>]+>/g, '')
		.replace(/&nbsp;/g, ' ')
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export function extract(payload) {
	let plain = '';
	let html = '';
	const attachments = [];
	const walk = (p) => {
		if (!p) return;
		if (p.filename && p.body?.attachmentId) {
			attachments.push({
				filename: p.filename,
				mimeType: p.mimeType,
				size: p.body.size,
				attachmentId: p.body.attachmentId,
			});
		} else if (p.body?.data) {
			if (p.mimeType === 'text/plain' && !plain)
				plain = b64url(p.body.data).toString('utf8');
			else if (p.mimeType === 'text/html' && !html)
				html = b64url(p.body.data).toString('utf8');
		}
		(p.parts ?? []).forEach(walk);
	};
	walk(payload);
	return { body: (plain || htmlToText(html)).trim(), attachments };
}

export function summarize(acct, m) {
	return {
		account: acct.email,
		id: m.id,
		threadId: m.threadId,
		date: header(m, 'Date'),
		from: header(m, 'From'),
		to: header(m, 'To'),
		cc: header(m, 'Cc') || undefined,
		subject: header(m, 'Subject'),
		// Gmail returns snippets HTML-escaped (&#39; &amp; ...)
		snippet: (m.snippet ?? '')
			.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))
			.replace(/&quot;/g, '"')
			.replace(/&lt;/g, '<')
			.replace(/&gt;/g, '>')
			.replace(/&amp;/g, '&'),
		labels: m.labelIds,
	};
}

export function full(acct, m) {
	const { body, attachments } = extract(m.payload);
	return { ...summarize(acct, m), snippet: undefined, body, attachments };
}

// ---------- drafting ----------
const encWord = (s) =>
	/^[\x20-\x7e]*$/.test(s)
		? s
		: `=?UTF-8?B?${Buffer.from(s).toString('base64')}?=`;

export function buildRaw({
	from,
	to,
	cc,
	bcc,
	subject,
	body,
	inReplyTo,
	references,
}) {
	const lines = [
		`From: ${from}`,
		`To: ${to}`,
		cc && `Cc: ${cc}`,
		bcc && `Bcc: ${bcc}`,
		`Subject: ${encWord(subject ?? '')}`,
		inReplyTo && `In-Reply-To: ${inReplyTo}`,
		references && `References: ${references}`,
		'MIME-Version: 1.0',
		'Content-Type: text/plain; charset="UTF-8"',
		'Content-Transfer-Encoding: base64',
		'',
		Buffer.from(body ?? '', 'utf8')
			.toString('base64')
			.replace(/.{76}/g, '$&\r\n'),
	].filter((l) => l !== undefined && l !== null && l !== false);
	return Buffer.from(lines.join('\r\n')).toString('base64url');
}

// Reply context: thread, recipients and headers taken from the message being answered,
// so the draft lands inside that conversation in Gmail.
export async function replyContext(acct, messageId) {
	const q = new URLSearchParams();
	['From', 'Reply-To', 'Subject', 'Message-ID', 'References'].forEach((h) =>
		q.append('metadataHeaders', h),
	);
	const msg = await gmail(
		acct,
		`/messages/${messageId}?format=metadata&${q}`,
	);
	const subj = header(msg, 'Subject');
	const mid = header(msg, 'Message-ID');
	return {
		threadId: msg.threadId,
		to: header(msg, 'Reply-To') || header(msg, 'From'),
		subject: /^re:/i.test(subj) ? subj : `Re: ${subj}`,
		inReplyTo: mid,
		references: [header(msg, 'References'), mid].filter(Boolean).join(' '),
	};
}

export async function draftMessage(acct, args) {
	let ctx = {};
	if (args.reply_to_message_id)
		ctx = await replyContext(acct, args.reply_to_message_id);
	const to = args.to ?? ctx.to;
	if (!to)
		throw new Error(
			'Need "to" (or reply_to_message_id to answer a message).',
		);
	const raw = buildRaw({
		from: acct.email,
		to,
		cc: args.cc,
		bcc: args.bcc,
		subject: args.subject ?? ctx.subject ?? '',
		body: args.body,
		inReplyTo: ctx.inReplyTo,
		references: ctx.references,
	});
	return {
		message: { raw, ...(ctx.threadId ? { threadId: ctx.threadId } : {}) },
		to,
		subject: args.subject ?? ctx.subject ?? '',
		threadId: ctx.threadId,
	};
}

export const draftsUrl = (acct) =>
	`https://mail.google.com/mail/u/${encodeURIComponent(acct.email)}/#drafts`;
export { basename };
