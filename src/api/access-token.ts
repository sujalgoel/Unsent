import { readClient, refreshTokenOf } from '../config/index.ts';
import type { Account } from '../types/index.ts';
import { fetchWithRetry } from './fetch-with-retry.ts';

interface TokenResponse {
	access_token?: string;
	expires_in?: number;
	error?: string;
}

const cache = new Map<string, { token: string; expires: number }>();

// What to send Google for a fresh token: the account's refresh token.
function grant(account: Account): URLSearchParams {
	const client = readClient();
	return new URLSearchParams({
		client_id: client.id,
		client_secret: client.secret,
		refresh_token: refreshTokenOf(account),
		grant_type: 'refresh_token',
	});
}

// A fresh access token for one account, cached until a minute before it expires.
export async function accessToken(account: Account): Promise<string> {
	const hit = cache.get(account.email);
	if (hit && hit.expires > Date.now() + 60_000) return hit.token;
	const res = await fetchWithRetry('https://oauth2.googleapis.com/token', {
		method: 'POST',
		headers: { 'content-type': 'application/x-www-form-urlencoded' },
		body: grant(account),
	});
	const json = (await res.json().catch(() => ({}))) as TokenResponse;
	if (!json.access_token)
		throw new Error(
			`${account.email}: the login is no longer valid (${json.error ?? res.status}). Link it again: unsent link ${account.email}`,
		);
	const expires = Date.now() + (json.expires_in ?? 0) * 1000;
	cache.set(account.email, { token: json.access_token, expires });
	return json.access_token;
}
