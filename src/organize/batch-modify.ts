import { gmailRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';

const PER_CALL = 1000; // Gmail's limit for one batchModify

// Add and remove labels on many messages, 1,000 per request.
export async function batchModify(
	account: Account,
	ids: readonly string[],
	add: readonly string[],
	remove: readonly string[],
): Promise<void> {
	for (let i = 0; i < ids.length; i += PER_CALL) {
		await gmailRequest(account, '/messages/batchModify', {
			method: 'POST',
			body: {
				ids: ids.slice(i, i + PER_CALL),
				addLabelIds: add,
				removeLabelIds: remove,
			},
		});
	}
}
