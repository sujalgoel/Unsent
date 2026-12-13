import { accessToken } from './access-token.mjs';

const API = 'https://gmail.googleapis.com/gmail/v1/users/me';

// One Gmail API call. Any send path is refused here, before it reaches Google.
export async function gmailRequest(account, path, options = {}) {
	if (/\/send\b/.test(path))
		throw new Error('Sending is not allowed. This tool only makes drafts.');
	const { method = 'GET', query, body } = options;
	const search = query ? `?${new URLSearchParams(query)}` : '';
	const res = await fetch(`${API}${path}${search}`, {
		method,
		headers: {
			authorization: `Bearer ${await accessToken(account)}`,
			...(body ? { 'content-type': 'application/json' } : {}),
		},
		body: body ? JSON.stringify(body) : undefined,
	});
	if (!res.ok) {
		const text = (await res.text()).slice(0, 300);
		throw new Error(
			`${account.email} ${method} ${path}: ${res.status} ${text}`,
		);
	}
	return res.status === 204 ? {} : res.json();
}
