import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import {
	configDir,
	listAccounts,
	logActivity,
	saveAccount,
} from '../config/index.ts';
import { readServiceKey } from '../auth/index.ts';
import { gmailRequest } from '../api/index.ts';
import { flagText } from '../flags/index.ts';
import type { Account, Flags } from '../types/index.ts';

const USAGE =
	'Usage: gmail link-service <service-account-key.json> --user person@yourdomain.com';

// gmail link-service <key.json> --user <address>
// Google Workspace: use a service account with domain-wide delegation to act
// as one user, with no sign-in. A Workspace admin must allow the service
// account's client id the gmail.modify scope (Admin console, API controls).
export async function linkServiceCommand([keyPath]: string[], flags: Flags) {
	const user = flagText(flags.user)?.toLowerCase();
	if (!keyPath || !user?.includes('@')) throw new Error(USAGE);
	const key = readServiceKey(keyPath);
	const dir = join(configDir, 'service');
	mkdirSync(dir, { recursive: true, mode: 0o700 });
	const keyFile = join(dir, `${key.client_email}.json`);
	copyFileSync(keyPath, keyFile);
	const account: Account = { email: user, service: { keyFile } };
	const p = await gmailRequest<{
		emailAddress: string;
		messagesTotal: number;
	}>(account, '/profile');
	saveAccount(account); // only once Google has accepted it
	logActivity(`LINK_SERVICE ${user} via ${key.client_email}`);
	return {
		linked: p.emailAddress,
		via: key.client_email,
		messages: p.messagesTotal,
		accounts: listAccounts().map((a) => a.email),
	};
}
