import { logActivity, resolveAccount } from '../config/index.ts';
import { namedFilters, settingsRequest } from '../settings/index.ts';
import type { Flags } from '../types/index.ts';

// unsent filter-delete <account> <filterId>... [--dry-run]
export async function filterDeleteCommand(
	[accountName, ...ids]: string[],
	flags: Flags,
) {
	if (!ids.length)
		throw new Error(
			'Usage: unsent filter-delete <account> <filterId>... (ids from unsent filters)',
		);
	const account = resolveAccount(accountName);
	const { filters } = await namedFilters(account);
	const missing = ids.filter((id) => !filters.some((f) => f.id === id));
	if (missing.length)
		throw new Error(`No filter with id ${missing.join(', ')}`);
	const gone = filters.filter((f) => f.id && ids.includes(f.id));
	if (flags['dry-run'] === true)
		return { dryRun: true, account: account.email, wouldDelete: gone };
	for (const id of ids)
		await settingsRequest(account, `/filters/${id}`, { method: 'DELETE' });
	logActivity(
		`FILTER_DELETE ${account.email} ids=${ids.join(',')} ${JSON.stringify(gone)}`,
	);
	return { account: account.email, deleted: gone };
}
