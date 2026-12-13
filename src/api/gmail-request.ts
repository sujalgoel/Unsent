import type { Account } from '../types/index.ts';
import { accessToken } from './access-token.ts';
import { requestTimeoutMs } from './request-timeout.ts';

const API = 'https://gmail.googleapis.com/gmail/v1/users/me';

interface RequestOptions {
	method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
	query?: Record<string, string>;
	body?: unknown;
}

// One Gmail API call, typed by the caller. Any send path is refused here,
// before it reaches Google.
export async function gmailRequest<T = unknown>(
	account: Account,
	path: string,
	options: RequestOptions = {},
): Promise<T> {
	if (/\/send\b/.test(path))
		throw new Error('Sending is not allowed. This tool only makes drafts.');
	const { method = 'GET', query, body } = options;
	const search = query ? `?${new URLSearchParams(query)}` : '';
	const headers: Record<string, string> = {
		authorization: `Bearer ${await accessToken(account)}`,
	};
	if (body !== undefined) headers['content-type'] = 'application/json';
	const res = await fetch(`${API}${path}${search}`, {
		method,
		headers,
		...(body !== undefined ? { body: JSON.stringify(body) } : {}),
		signal: AbortSignal.timeout(requestTimeoutMs),
	});
	if (!res.ok) {
		const text = (await res.text()).slice(0, 300);
		throw new Error(
			`${account.email} ${method} ${path}: ${res.status} ${text}`,
		);
	}
	return (res.status === 204 ? {} : await res.json()) as T;
}
