// The Google sign-in link. prompt=consent makes Google return a refresh token
// every time; login_hint pre-selects the account when an address is given;
// state ties Google's answer to this sign-in.
export function buildAuthUrl(
	clientId: string,
	redirectUri: string,
	hint: string | undefined,
	scope: string,
	state: string,
): string {
	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: redirectUri,
		response_type: 'code',
		scope,
		access_type: 'offline',
		prompt: 'consent select_account',
		state,
	});
	if (hint?.includes('@')) params.set('login_hint', hint);
	return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}
