import { readClient, saveAccount, listAccounts } from '../config/index.mjs';
import { buildAuthUrl } from './build-auth-url.mjs';
import { startLoopback } from './start-loopback.mjs';
import { waitForCode } from './wait-for-code.mjs';
import { exchangeCode } from './exchange-code.mjs';
import { fetchProfile } from './fetch-profile.mjs';
import { copyToClipboard } from './copy-to-clipboard.mjs';

// Link one Gmail account: sign in with Google in the browser, then store the
// refresh token. Needs a browser on this machine.
export async function linkAccount(hint) {
	const client = readClient();
	const { server, redirectUri } = await startLoopback();
	try {
		const url = buildAuthUrl(client.id, redirectUri, hint);
		const copied = copyToClipboard(url) ? ' (copied to the clipboard)' : '';
		console.error(
			`Open this link, choose the account and press Allow${copied}:\n\n${url}\n\nWaiting...`,
		);
		const code = await waitForCode(server, redirectUri);
		const tokens = await exchangeCode(client, code, redirectUri);
		const profile = await fetchProfile(tokens.access_token);
		saveAccount(profile.emailAddress, tokens.refresh_token);
		return {
			linked: profile.emailAddress,
			messages: profile.messagesTotal,
			accounts: listAccounts().map((a) => a.email),
		};
	} finally {
		server.close();
	}
}
