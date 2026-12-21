import { gmailRequest } from '../api/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account } from '../types/index.ts';
import type { Push } from './local-changes.ts';

// Send tag changes made in notmuch to Gmail as label changes, 8 at a time.
export async function pushTags(
	account: Account,
	changes: Push[],
): Promise<void> {
	await mapLimit(changes, 8, (c) =>
		gmailRequest(account, `/messages/${c.id}/modify`, {
			method: 'POST',
			body: { addLabelIds: c.add, removeLabelIds: c.remove },
		}),
	);
}
