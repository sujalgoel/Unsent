import { logActivity, resolveAccount } from '../config/index.ts';
import { listLabels } from '../organize/index.ts';
import { createFilter, filterFromFlags, toGmail } from '../settings/index.ts';
import type { Flags } from '../types/index.ts';

// unsent filter-create <account> --from x [--subject y] --label L --archive ...
export async function filterCreateCommand(
	[accountName]: string[],
	flags: Flags,
) {
	const filter = filterFromFlags(flags);
	const account = resolveAccount(accountName);
	const labels = await listLabels(account);
	toGmail(filter, labels); // fails now if a label doesn't exist
	if (flags['dry-run'] === true)
		return { dryRun: true, account: account.email, wouldCreate: filter };
	const id = await createFilter(account, filter, labels);
	logActivity(
		`FILTER_CREATE ${account.email} id=${id} ${JSON.stringify(filter)}`,
	);
	return { account: account.email, created: id, filter };
}
