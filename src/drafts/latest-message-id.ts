import { gmailRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';

// The id of the newest real message in a thread (drafts skipped), for
// --reply-thread.
export async function latestMessageId(
	account: Account,
	threadId: string,
): Promise<string> {
	const t = await gmailRequest<{
		messages?: { id: string; labelIds?: string[] }[];
	}>(account, `/threads/${threadId}`, { query: { format: 'minimal' } });
	const real = (t.messages ?? []).filter(
		(m) => !m.labelIds?.includes('DRAFT'),
	);
	const last = real.at(-1);
	if (!last)
		throw new Error(`Thread ${threadId} has no messages to reply to.`);
	return last.id;
}
