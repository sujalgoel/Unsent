import { resolveAccount } from '../config/index.ts';
import { filtersXml, namedFilters } from '../settings/index.ts';
import { flagText } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';

// unsent filters <account> [--xml]: every filter, with label names. The JSON is
// a filters file (edit it, then filters-apply); --xml is Gmail's own export format.
export async function filtersCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const { filters } = await namedFilters(account);
	if (flags.xml === true || flagText(flags.export) === 'xml') {
		process.stdout.write(filtersXml.write(filters));
		return undefined;
	}
	return filters;
}
