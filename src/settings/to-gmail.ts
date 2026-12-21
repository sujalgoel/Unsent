import type { GmailFilter, GmailLabel, NamedFilter } from '../types/index.ts';
import { findLabel } from '../organize/index.ts';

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
