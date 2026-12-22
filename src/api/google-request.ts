import type { Account } from '../types/index.ts';
import { accessToken } from './access-token.ts';
import { ApiError } from './api-error.ts';
import { fetchWithRetry } from './fetch-with-retry.ts';

const NEEDS: Record<string, string> = {
	'people.googleapis.com': 'contacts',
	'www.googleapis.com/calendar': 'calendar',
};

// The extra access a Google API needs, or undefined for Gmail itself.
function extraFor(url: string): string | undefined {
	return Object.entries(NEEDS).find(([host]) => url.includes(host))?.[1];
}

// One call to another Google API (People, Calendar) with the account's login.
// Says how to add the access when the account was linked without it.
export async function googleRequest<T>(
	account: Account,
	url: string,
	options: { method?: 'GET' | 'POST' | 'DELETE'; body?: unknown } = {},
): Promise<T> {
	const extra = extraFor(url);
	if (extra && !account.extras?.includes(extra))
		throw new Error(
			`${account.email} was linked without ${extra} access. Link it again with: unsent link ${account.email} --with ${extra}`,
		);
	const { method = 'GET', body } = options;
	const res = await fetchWithRetry(url, {
		method,
		headers: {
			authorization: `Bearer ${await accessToken(account)}`,
			...(body !== undefined
				? { 'content-type': 'application/json' }
				: {}),
		},
		...(body !== undefined ? { body: JSON.stringify(body) } : {}),
	});
	if (!res.ok)
		throw new ApiError(
			`${account.email} ${method} ${url.replace(/\?.*/, '')}: ${String(res.status)} ${(await res.text()).slice(0, 300)}`,
			res.status,
		);
	return (res.status === 204 ? {} : await res.json()) as T;
}
