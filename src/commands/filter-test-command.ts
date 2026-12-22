import { resolveAccount } from '../config/index.ts';
import { listIds } from '../search/index.ts';
import {
	criteriaQuery,
	filterFromFlags,
	namedFilters,
	readFiltersFile,
} from '../settings/index.ts';
import { flagText } from '../flags/index.ts';
import type { Account, Flags, NamedFilter } from '../types/index.ts';

const OPT = {
	max: 100,
	all: false,
	pageToken: undefined,
	headers: [],
	body: false,
	maxBody: 0,
};

async function count(account: Account, f: NamedFilter) {
	const query = criteriaQuery(f.criteria);
	const { ids, nextPageToken } = await listIds(account, query, OPT);
	return {
		...(f.id ? { id: f.id } : {}),
		query,
		matches: nextPageToken ? `${String(ids.length)}+` : ids.length,
		action: f.action,
	};
}

// unsent filter-test <account> [--file filters.json | --id <filterId> | --from x ...]
// How much existing mail each filter would catch, by running its criteria as a search.
export async function filterTestCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const file = flagText(flags.file);
	const id = flagText(flags.id);
	let list: NamedFilter[];
	if (file) list = readFiltersFile(file);
	else if (id)
		list = (await namedFilters(account)).filters.filter((f) => f.id === id);
	else list = [filterFromFlags({ ...flags, archive: flags.archive ?? true })];
	if (!list.length) throw new Error(`No filter with id ${id ?? ''}`);
	return Promise.all(list.map((f) => count(account, f)));
}
