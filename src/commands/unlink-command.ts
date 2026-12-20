import {
	keychain,
	logActivity,
	refreshTokenOf,
	removeAccount,
	resolveAccount,
} from '../config/index.ts';
import { revokeToken } from '../auth/index.ts';
import type { Flags } from '../types/index.ts';

// gmail unlink <account> [--keep-access]
// Cancels the login at Google (unless --keep-access) and deletes it from this machine.
export async function unlinkCommand([accountName]: string[], flags: Flags) {
	if (!accountName)
		throw new Error('Usage: gmail unlink <account> [--keep-access]');
	const account = resolveAccount(accountName);
	if (flags['dry-run'] === true)
		return {
			dryRun: true,
			wouldUnlink: account.email,
			wouldRevoke: flags['keep-access'] !== true,
		};
	const revoked =
		flags['keep-access'] === true
			? false
			: account.service
				? false // a service account has no per-user login to cancel
				: await revokeToken(refreshTokenOf(account));
	removeAccount(account.email);
	if (account.store === 'keychain') keychain.remove(account.email);
	logActivity(`UNLINK ${account.email} revoked=${String(revoked)}`);
	return { unlinked: account.email, revokedAtGoogle: revoked };
}
