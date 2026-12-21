import type { GmailFilter, GmailLabel, NamedFilter } from '../types/index.ts';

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
