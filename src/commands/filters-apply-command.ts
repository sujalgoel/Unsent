import { logActivity, resolveAccount } from '../config/index.ts';
import {
	createFilter,
	namedFilters,
	planFilters,
	readFiltersFile,
	settingsRequest,
	toGmail,
	type FilterPlan,
} from '../settings/index.ts';
import type { Account, Flags, GmailLabel } from '../types/index.ts';

const USAGE =
	'Usage: unsent filters-apply <account> <filters.json|filters.xml> [--prune] [--dry-run]';

async function apply(account: Account, plan: FilterPlan, labels: GmailLabel[]) {
	for (const f of plan.create) await createFilter(account, f, labels);
	for (const f of plan.remove)
		if (f.id)
			await settingsRequest(account, `/filters/${f.id}`, {
				method: 'DELETE',
			});
}

// unsent filters-apply <account> <file.json|file.xml> [--prune] [--dry-run]
// Filters as code: make Gmail's filters match a file. Adds the ones missing;
// with --prune also deletes the ones not in the file. --dry-run shows the plan.
export async function filtersApplyCommand(
	[accountName, file]: string[],
	flags: Flags,
) {
	if (!file) throw new Error(USAGE);
	const wanted = readFiltersFile(file);
	const account = resolveAccount(accountName);
	const { filters, labels } = await namedFilters(account);
	const plan = planFilters(wanted, filters, flags.prune === true);
	for (const f of plan.create) toGmail(f, labels); // every label must exist before anything changes
	const base = {
		account: account.email,
		create: plan.create,
		remove: plan.remove,
		unchanged: plan.keep,
	};
	if (flags['dry-run'] === true) return { dryRun: true, ...base };
	await apply(account, plan, labels);
	logActivity(
		`FILTERS_APPLY ${account.email} file=${file} created=${String(plan.create.length)} removed=${JSON.stringify(plan.remove)}`,
	);
	return base;
}
