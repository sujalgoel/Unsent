import { listLabels } from '../organize/index.ts';
import type { Account, GmailLabel, NamedFilter } from '../types/index.ts';
import { listFilters } from './list-filters.ts';
import { toNamed } from './filter-names.ts';

// The account's filters with label names, and the labels used to name them.
export async function namedFilters(
	account: Account,
): Promise<{ filters: NamedFilter[]; labels: GmailLabel[] }> {
	const [raw, labels] = await Promise.all([
		listFilters(account),
		listLabels(account),
	]);
	return { filters: raw.map((f) => toNamed(f, labels)), labels };
}
