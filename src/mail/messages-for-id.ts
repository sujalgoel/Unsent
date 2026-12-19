import { ApiError, gmailRequest } from '../api/index.ts';
import type { Account, GmailMessage } from '../types/index.ts';

// The full message for an id, or every message of the thread when the id is a
// thread id. Draft message ids work too: a draft's message is a message.
export async function messagesForId(
	account: Account,
	id: string,
): Promise<GmailMessage[]> {
	try {
		return [
			await gmailRequest<GmailMessage>(account, `/messages/${id}`, {
				query: { format: 'full' },
			}),
		];
	} catch (e) {
		if (!(e instanceof ApiError) || (e.status !== 404 && e.status !== 400))
			throw e;
		const t = await gmailRequest<{ messages?: GmailMessage[] }>(
			account,
			`/threads/${id}`,
			{
				query: { format: 'full' },
			},
		);
		return t.messages ?? [];
	}
}
