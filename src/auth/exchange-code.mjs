// Trade the sign-in code for tokens and check Gmail access was granted.
export async function exchangeCode(client, code, redirectUri) {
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
	});
	const tokens = await res.json().catch(() => ({}));
	if (!tokens.refresh_token)
		throw new Error(
			`Google returned no refresh token (${res.status}): ${JSON.stringify(tokens).slice(0, 200)}`,
		);
	if (!String(tokens.scope).includes('gmail.modify'))
		throw new Error(
			`Gmail access was not granted (got: ${tokens.scope}). Run gmail link again and tick the Gmail box.`,
		);
	return tokens;
}
