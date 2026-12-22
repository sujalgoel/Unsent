import type { GmailLabel } from '../types/index.ts';

// A label by id or by name (case-insensitive), or an error listing close ones.
export function findLabel(
	labels: readonly GmailLabel[],
	wanted: string,
): GmailLabel {
	const w = wanted.toLowerCase();
	const hit =
		labels.find((l) => l.id === wanted) ??
		labels.find((l) => l.name.toLowerCase() === w);
	if (hit) return hit;
	const close = labels
		.filter((l) => l.name.toLowerCase().includes(w))
		.map((l) => l.name);
	throw new Error(
		`No label "${wanted}".${close.length ? ` Did you mean: ${close.slice(0, 5).join(', ')}?` : ''} Create it with: unsent label-create <account> "${wanted}"`,
	);
}
