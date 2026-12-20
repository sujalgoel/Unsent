import { gmailRequest } from '../api/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account } from '../types/index.ts';
import { batchModify } from './batch-modify.ts';

export interface Change {
	add: readonly string[]; // label ids to add
	remove: readonly string[]; // label ids to remove
	trash?: 'trash' | 'untrash';
}

// Apply one change to messages (batched) or threads (one call each, 8 at a time).
export async function modifyIds(
	account: Account,
	ids: readonly string[],
	change: Change,
	threads: boolean,
): Promise<void> {
	const kind = threads ? 'threads' : 'messages';
	if (!ids.length) return; // nothing matched: no call to Google at all
	if (change.trash) {
		await mapLimit(ids, 8, (id) =>
			gmailRequest(account, `/${kind}/${id}/${change.trash ?? 'trash'}`, {
				method: 'POST',
			}),
		);
		return;
	}
	if (!threads) return batchModify(account, ids, change.add, change.remove);
	await mapLimit(ids, 8, (id) =>
		gmailRequest(account, `/threads/${id}/modify`, {
			method: 'POST',
			body: { addLabelIds: change.add, removeLabelIds: change.remove },
		}),
	);
}
