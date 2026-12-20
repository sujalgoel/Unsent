import { logActivity, resolveAccount } from '../config/index.ts';
import type { Account, Flags } from '../types/index.ts';
import { idsFromInput } from './ids-from-input.ts';
import { modifyIds, type Change } from './modify-ids.ts';

// The shared body of every organizing command: work out the ids, show them
// on --dry-run, otherwise apply the change and log it.
export async function runChange(
	label: string,
	[accountName, ...rest]: string[],
	flags: Flags,
	changeFor: (account: Account) => Promise<Change> | Change,
) {
	const account = resolveAccount(accountName);
	const ids = await idsFromInput(account, rest, flags);
	const change = await changeFor(account);
	const threads = flags.threads === true;
	const base = {
		account: account.email,
		action: label,
		kind: threads ? 'threads' : 'messages',
		count: ids.length,
	};
	if (flags['dry-run'] === true)
		return { ...base, dryRun: true, changed: 0, ids };
	await modifyIds(account, ids, change, threads);
	logActivity(
		`${label.toUpperCase()} ${account.email} ${base.kind}=${ids.length} ids=${ids.slice(0, 20).join(',')}`,
	);
	return { ...base, changed: ids.length };
}
