import {
	keychain,
	logActivity,
	refreshTokenOf,
	resolveAccount,
	saveAccount,
} from '../config/index.ts';
import type { Account, Flags } from '../types/index.ts';

const USAGE = 'Usage: gmail token-store <account> keychain|file';

// Keychain: save there, read it back, and only then drop it from the file.
function toKeychain(a: Account, token: string): Account {
	if (!keychain.available())
		throw new Error(
			'No OS keychain here (macOS security or Linux secret-tool).',
		);
	keychain.write(a.email, token);
	if (keychain.read(a.email) !== token)
		throw new Error(
			'The keychain did not give the token back; the file was left as it was.',
		);
	const moved: Account = { ...a, store: 'keychain' };
	delete moved.refresh_token;
	return moved;
}

// gmail token-store <account> keychain|file [--dry-run]
// Moves an account's saved login between its file and the OS keychain.
export function tokenStoreCommand(
	[accountName, where]: string[],
	flags: Flags,
) {
	if (where !== 'keychain' && where !== 'file') throw new Error(USAGE);
	const a = resolveAccount(accountName);
	if (a.service)
		throw new Error(
			`${a.email} uses a service account key, not a saved login.`,
		);
	const from = a.store ?? 'file';
	if (from === where)
		return { account: a.email, store: where, changed: false };
	if (flags['dry-run'] === true)
		return {
			dryRun: true,
			account: a.email,
			wouldMove: `${from} → ${where}`,
		};
	const token = refreshTokenOf(a);
	const plain: Account = { ...a, refresh_token: token };
	delete plain.store;
	saveAccount(where === 'keychain' ? toKeychain(a, token) : plain);
	if (where === 'file') keychain.remove(a.email);
	logActivity(`TOKEN_STORE ${a.email} ${from}->${where}`);
	return { account: a.email, store: where, changed: true };
}
