#!/usr/bin/env node
// Link one Gmail account to the `gmail` command. Run it where a browser is available:
//   gmail link [email-hint]        (or: node auth.mjs [email-hint])
// Prints a Google sign-in link (also copied to the clipboard on macOS). Pick the
// account, press Allow, and the login is saved to ~/.config/gmail/accounts/<email>.json.
// Permission asked: gmail.modify (read + drafts). Not gmail.send: it cannot send.
// To use the accounts on a server too, copy ~/.config/gmail there (scp -r).
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import * as L from './lib.mjs';

const hint = process.argv[2];
const c = L.client();
const server = http.createServer();
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const redirect = `http://127.0.0.1:${server.address().port}`;
const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams(
	{
		client_id: c.id,
		redirect_uri: redirect,
		response_type: 'code',
		scope: L.SCOPE,
		access_type: 'offline',
		prompt: 'consent select_account',
		...(hint && hint.includes('@') ? { login_hint: hint } : {}),
	},
)}`;

try {
	execFileSync('pbcopy', { input: url });
} catch {}
console.log(
	`Open this link, choose the account${hint ? ` (${hint})` : ''} and press Allow (copied to clipboard):\n\n${url}\n\nWaiting...`,
);

const code = await new Promise((resolve, reject) => {
	const timer = setTimeout(
		() => reject(new Error('Timed out after 10 minutes.')),
		600_000,
	);
	server.on('request', (req, res) => {
		const u = new URL(req.url, redirect);
		const code = u.searchParams.get('code');
		const err = u.searchParams.get('error');
		if (!code && !err) return res.end();
		res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
		res.end(
			err
				? `<h2>Not linked: ${err}</h2>`
				: '<h2>Linked. You can close this tab.</h2>',
		);
		clearTimeout(timer);
		err ? reject(new Error(err)) : resolve(code);
	});
});
server.close();

const r = await fetch('https://oauth2.googleapis.com/token', {
	method: 'POST',
	headers: { 'content-type': 'application/x-www-form-urlencoded' },
	body: new URLSearchParams({
		code,
		client_id: c.id,
		client_secret: c.secret,
		redirect_uri: redirect,
		grant_type: 'authorization_code',
	}),
});
const t = await r.json();
if (!t.refresh_token)
	throw new Error(
		`No refresh token returned: ${JSON.stringify(t).slice(0, 200)}`,
	);
if (!String(t.scope).includes('gmail.modify'))
	throw new Error(
		`Gmail permission was not granted (got: ${t.scope}). Run again and tick the Gmail box.`,
	);
const p = await (
	await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
		headers: { authorization: `Bearer ${t.access_token}` },
	})
).json();
L.saveAccount(p.emailAddress, t.refresh_token);
console.log(
	`\nLinked ${p.emailAddress} (${p.messagesTotal} messages). Linked accounts now: ${L.accounts()
		.map((a) => a.email)
		.join(', ')}`,
);
