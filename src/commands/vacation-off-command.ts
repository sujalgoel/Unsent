import { logActivity, resolveAccount } from '../config/index.ts';
import { settingsRequest } from '../settings/index.ts';
import type { Flags } from '../types/index.ts';

interface Vacation {
	enableAutoReply: boolean;
	[k: string]: unknown;
}

// unsent vacation-off <account> [--dry-run]: turn the vacation auto-reply off.
// There is no "on": an auto-reply is Gmail sending mail, and this tool never sends.
export async function vacationOffCommand(
	[accountName]: string[],
	flags: Flags,
) {
	const account = resolveAccount(accountName);
	const v = await settingsRequest<Vacation>(account, '/vacation');
	if (!v.enableAutoReply)
		return { account: account.email, autoReply: false, changed: false };
	if (flags['dry-run'] === true)
		return { dryRun: true, account: account.email, wouldTurnOff: true };
	await settingsRequest(account, '/vacation', {
		method: 'PUT',
		body: { ...v, enableAutoReply: false },
	});
	logActivity(`VACATION_OFF ${account.email}`);
	return { account: account.email, autoReply: false, changed: true };
}
