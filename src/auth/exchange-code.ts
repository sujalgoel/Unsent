import { requestTimeoutMs } from '../api/index.ts';

interface Tokens {
	access_token: string;
	refresh_token: string;
	scope: string;
}

// Trade the sign-in code for tokens and check Gmail access was granted.
export async function exchangeCode(
	client: { id: string; secret: string },
	code: string,
	redirectUri: string,
	scope: 'modify' | 'readonly' = 'modify',
): Promise<Tokens> {
	const res = await fetch('https://oauth2.googleapis.com/token', {
		method: 'POST',
		headers: { 'content-type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({
			code,
			client_id: client.id,
			client_secret: client.secret,
			redirect_uri: redirectUri,
			grant_type: 'authorization_code',
		}),
		signal: AbortSignal.timeout(requestTimeoutMs),
	});
	const tokens = (await res.json().catch(() => ({}))) as Partial<Tokens>;
	if (!tokens.refresh_token || !tokens.access_token)
		throw new Error(
			`Google returned no tokens (${res.status}): ${JSON.stringify(tokens).slice(0, 200)}`,
		);
	if (!String(tokens.scope).includes(`gmail.${scope}`))
		throw new Error(
			`Gmail access was not granted (got: ${tokens.scope}). Run unsent link again and tick the Gmail box.`,
		);
	return tokens as Tokens;
}
