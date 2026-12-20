import type { NamedFilter } from '../types/index.ts';
import { filterKey } from './filter-names.ts';

export interface FilterPlan {
	create: NamedFilter[]; // in the file, not in Gmail
	remove: NamedFilter[]; // in Gmail, not in the file (only with prune)
	keep: number;
}

// What applying a filters file would change. Gmail filters can't be edited,
// so a changed filter is one removal plus one creation.
export function planFilters(
	wanted: NamedFilter[],
	current: NamedFilter[],
	prune: boolean,
): FilterPlan {
	const have = new Set(current.map(filterKey));
	const want = new Set(wanted.map(filterKey));
	const seen = new Set<string>();
	const create = wanted.filter((f) => {
		const k = filterKey(f);
		const fresh = !have.has(k) && !seen.has(k);
		seen.add(k);
		return fresh;
	});
	const remove = prune ? current.filter((f) => !want.has(filterKey(f))) : [];
	return { create, remove, keep: current.length - remove.length };
}
