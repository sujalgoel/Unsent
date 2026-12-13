import { readClient } from '../config/index.ts';
import type { Account } from '../types/index.ts';
import { requestTimeoutMs } from './request-timeout.ts';

interface TokenResponse {
	access_token?: string;
	expires_in?: number;
	error?: string;
}

const cache = new Map<string, { token: string; expires: number }>();

// A fresh access token for one account, cached until a minute before it expires.
export async function accessToken(account: Account): Promise<string> {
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
		signal: AbortSignal.timeout(requestTimeoutMs),
	});
	const json = (await res.json().catch(() => ({}))) as TokenResponse;
	if (!json.access_token)
		throw new Error(
			`${account.email}: the login is no longer valid (${json.error ?? res.status}). Link it again: gmail link ${account.email}`,
		);
	const expires = Date.now() + (json.expires_in ?? 0) * 1000;
	cache.set(account.email, { token: json.access_token, expires });
	return json.access_token;
}
