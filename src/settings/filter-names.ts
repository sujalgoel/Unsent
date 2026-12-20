import type { GmailFilter, GmailLabel, NamedFilter } from '../types/index.ts';
import { findLabel } from '../organize/index.ts';

const nameOf = (labels: GmailLabel[], id: string) =>
	labels.find((l) => l.id === id)?.name ?? id;

// Label ids → names, for showing and saving filters.
export function toNamed(f: GmailFilter, labels: GmailLabel[]): NamedFilter {
	const { addLabelIds = [], removeLabelIds = [], forward } = f.action;
	const action: NamedFilter['action'] = {};
	if (addLabelIds.length)
		action.addLabels = addLabelIds.map((id) => nameOf(labels, id));
	if (removeLabelIds.length)
		action.removeLabels = removeLabelIds.map((id) => nameOf(labels, id));
	if (forward) action.forward = forward;
	return { ...(f.id ? { id: f.id } : {}), criteria: f.criteria, action };
}

// Names → label ids, for creating filters. A label that doesn't exist is an error.
export function toGmail(f: NamedFilter, labels: GmailLabel[]): GmailFilter {
	const ids = (names: string[] = []) =>
		names.map((n) => findLabel(labels, n).id);
	const add = ids(f.action.addLabels);
	const remove = ids(f.action.removeLabels);
	return {
		criteria: f.criteria,
		action: {
			...(add.length ? { addLabelIds: add } : {}),
			...(remove.length ? { removeLabelIds: remove } : {}),
		},
	};
}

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
