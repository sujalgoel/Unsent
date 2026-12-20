import type { Account, GmailLabel, NamedFilter } from '../types/index.ts';
import { settingsRequest } from './settings-request.ts';
import { toGmail } from './filter-names.ts';

// Create one filter. Forwarding filters are refused: this tool never sends.
export async function createFilter(
	account: Account,
	f: NamedFilter,
	labels: GmailLabel[],
): Promise<string> {
	if (f.action.forward)
		throw new Error(
			`Filters that forward mail are not allowed (forward to ${f.action.forward}): this tool never sends email.`,
		);
	const r = await settingsRequest<{ id: string }>(account, '/filters', {
		method: 'POST',
		body: toGmail(f, labels),
	});
	return r.id;
}
