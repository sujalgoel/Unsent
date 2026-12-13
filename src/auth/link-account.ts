import { readClient, saveAccount, listAccounts } from '../config/index.ts';
import { buildAuthUrl } from './build-auth-url.ts';
import { startLoopback } from './start-loopback.ts';
import { waitForCode } from './wait-for-code.ts';
import { exchangeCode } from './exchange-code.ts';
import { fetchProfile } from './fetch-profile.ts';
import { copyToClipboard } from './copy-to-clipboard.ts';

// Link one Gmail account: sign in with Google in the browser, then store the
// refresh token. Needs a browser on this machine.
export async function linkAccount(hint: string | undefined): Promise<{
	linked: string;
	messages: number;
	accounts: string[];
}> {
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
