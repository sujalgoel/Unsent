import type { NamedFilter } from '../types/index.ts';

// The same filter, whatever the key order: for comparing a file with Gmail.
export function filterKey(f: NamedFilter): string {
	const sorted = (o: object): unknown =>
		Object.fromEntries(
			Object.entries(o)
				.filter(([, v]) => v !== undefined && v !== false)
				.sort(([a], [b]) => a.localeCompare(b))
				.map(([k, v]) => [
					k,
					Array.isArray(v) ? [...(v as string[])].sort() : v,
				]),
		);
	return JSON.stringify([sorted(f.criteria), sorted(f.action)]);
}
