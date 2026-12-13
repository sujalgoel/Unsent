import { readClient } from '../config/index.mjs';

const cache = new Map(); // email -> { token, expires }

// A fresh access token for one account, cached until a minute before it expires.
export async function accessToken(account) {
	const hit = cache.get(account.email);
	if (hit && hit.expires > Date.now() + 60_000) return hit.token;
	const client = readClient();
	const res = await fetch('https://oauth2.googleapis.com/token', {
		method: 'POST',
		headers: { 'content-type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({
			client_id: client.id,
			client_secret: client.secret,
			refresh_token: account.refresh_token,
			grant_type: 'refresh_token',
		}),
	});
	const json = await res.json().catch(() => ({}));
	if (!json.access_token)
		throw new Error(
			`${account.email}: the login is no longer valid (${json.error ?? res.status}). Link it again: gmail link ${account.email}`,
		);
	const expires = Date.now() + json.expires_in * 1000;
	cache.set(account.email, { token: json.access_token, expires });
	return json.access_token;
}
