import type { Account } from '../types/index.ts';
import { accessToken } from './access-token.ts';
import { ApiError } from './api-error.ts';
import { fetchWithRetry } from './fetch-with-retry.ts';

const API = 'https://gmail.googleapis.com/gmail/v1/users/me';

interface RequestOptions {
	method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
	query?: Record<string, string | string[]>;
	body?: unknown;
	raw?: boolean; // return the response text instead of parsed JSON
}

// Query string; an array value repeats the key (metadataHeaders=a&metadataHeaders=b).
function queryString(query: RequestOptions['query']): string {
	if (!query) return '';
	const q = new URLSearchParams();
	for (const [k, v] of Object.entries(query))
		for (const item of Array.isArray(v) ? v : [v]) q.append(k, item);
	return `?${q}`;
}

// Stops a call before it reaches Google: any send, and any change from an
// account linked read-only.
function refuse(account: Account, path: string, method: string): void {
	// An id like "../profile" or "x?y" would turn into a different API call
	// (URLs fold "/a/../b" into "/b", and %2e counts as a dot): ids come from
	// scripts and agents, so a path with any of these is refused.
	if (/(^|\/)(\.|%2e){1,2}(\/|$)|[?#\\]/i.test(path))
		throw new Error(`Not a valid Gmail id in ${path}`);
	if (/\/send\b/.test(path))
		throw new Error('Sending is not allowed. This tool only makes drafts.');
	if (account.scope === 'readonly' && method !== 'GET')
		throw new Error(
			`${account.email} is linked read-only, so it can't change anything. Link it again without --read-only to allow that.`,
		);
}

// One Gmail API call, typed by the caller, retried on rate limits. Any send
// path is refused here, before it reaches Google.
export async function gmailRequest<T = unknown>(
	account: Account,
	path: string,
	options: RequestOptions = {},
): Promise<T> {
	const { method = 'GET', query, body } = options;
	refuse(account, path, method);
	const headers: Record<string, string> = {
		authorization: `Bearer ${await accessToken(account)}`,
	};
	if (body !== undefined) headers['content-type'] = 'application/json';
	const res = await fetchWithRetry(`${API}${path}${queryString(query)}`, {
		method,
		headers,
		...(body !== undefined ? { body: JSON.stringify(body) } : {}),
	});
	if (!res.ok) {
		const text = (await res.text()).slice(0, 300);
		throw new ApiError(
			`${account.email} ${method} ${path}: ${res.status} ${text}`,
			res.status,
		);
	}
	if (options.raw) return (await res.text()) as T;
	return (res.status === 204 ? {} : await res.json()) as T;
}
