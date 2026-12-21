import { randomBytes } from 'node:crypto';
import { readClient, saveAccount, listAccounts } from '../config/index.ts';
import { buildAuthUrl } from './build-auth-url.ts';
import { startLoopback } from './start-loopback.ts';
import { waitForCode } from './wait-for-code.ts';
import { readPastedCode } from './read-pasted-code.ts';
import { exchangeCode } from './exchange-code.ts';
import { fetchProfile } from './fetch-profile.ts';
import { copyToClipboard } from './copy-to-clipboard.ts';
import { EXTRA_SCOPES } from './extra-scopes.ts';
import { scopeUrl } from './scope-url.ts';

export interface LinkOptions {
	readOnly: boolean; // gmail.readonly instead of gmail.modify
	manual: boolean; // sign in on another device and paste the address back
	extras: string[]; // optional Google access: contacts, calendar
}

interface SignIn {
	clientId: string;
	redirectUri: string;
	hint: string | undefined;
	scope: 'modify' | 'readonly';
	extras: string[];
}

// The extras Google actually granted (a person can untick boxes).
const granted = (extras: string[], scopes: string) =>
	extras.filter((e) =>
		(EXTRA_SCOPES[e] ?? []).every((s) => scopes.split(' ').includes(s)),
	);

const howTo = (manual: boolean, copied: string, url: string) =>
	manual
		? `Open this link on any device, choose the account and press Allow${copied}.\nThe browser then tries to open a 127.0.0.1 page that won't load: copy that page's whole address and paste it here.\n\n${url}\n`
		: `Open this link, choose the account and press Allow${copied}:\n\n${url}\n\nWaiting...`;

// Show the sign-in link, then wait for the code: from the local server, or
// pasted in with --manual.
async function signIn(
	s: SignIn,
	server: Parameters<typeof waitForCode>[0],
	manual: boolean,
) {
	const state = randomBytes(16).toString('hex');
	const url = buildAuthUrl(
		s.clientId,
		s.redirectUri,
		s.hint,
		scopeUrl(s.scope, s.extras),
		state,
	);
	const copied = copyToClipboard(url) ? ' (copied to the clipboard)' : '';
	console.error(howTo(manual, copied, url));
	return manual
		? readPastedCode(state)
		: waitForCode(server, s.redirectUri, state);
}

// Store the new login with what Google granted, and report it.
async function save(
	tokens: Awaited<ReturnType<typeof exchangeCode>>,
	opt: LinkOptions,
) {
	const profile = await fetchProfile(tokens.access_token);
	const email = profile.emailAddress;
	const extras = granted(opt.extras, tokens.scope);
	saveAccount({
		email,
		refresh_token: tokens.refresh_token,
		...(opt.readOnly ? { scope: 'readonly' as const } : {}),
		...(extras.length ? { extras } : {}),
	});
	const accounts = listAccounts().map((a) => a.email);
	return {
		linked: email,
		readOnly: opt.readOnly,
		extras,
		messages: profile.messagesTotal,
		accounts,
	};
}

// Link one Gmail account through Google sign-in and store its refresh token.
export async function linkAccount(hint: string | undefined, opt: LinkOptions) {
	const client = readClient();
	const scope = opt.readOnly ? 'readonly' : 'modify';
	const { server, redirectUri } = await startLoopback();
	try {
		const code = await signIn(
			{
				clientId: client.id,
				redirectUri,
				hint,
				scope,
				extras: opt.extras,
			},
			server,
			opt.manual,
		);
		const tokens = await exchangeCode(client, code, redirectUri, scope);
		return await save(tokens, opt);
	} finally {
		server.close();
	}
}
