import { fetchWithRetry } from '../api/index.ts';

// Tell Google to cancel a login, so the saved token stops working everywhere.
// Returns false if Google refused (for example, the token was already revoked).
export async function revokeToken(token: string): Promise<boolean> {
	const res = await fetchWithRetry('https://oauth2.googleapis.com/revoke', {
		method: 'POST',
		headers: { 'content-type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({ token }),
	});
	return res.ok;
}
