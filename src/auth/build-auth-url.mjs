import { gmailScope } from '../api/index.mjs';

// The Google sign-in link. prompt=consent makes Google return a refresh token
// every time; login_hint pre-selects the account when an address is given.
export function buildAuthUrl(clientId, redirectUri, hint) {
	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: redirectUri,
		response_type: 'code',
		scope: gmailScope,
		access_type: 'offline',
		prompt: 'consent select_account',
	});
	if (hint && hint.includes('@')) params.set('login_hint', hint);
	return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}
