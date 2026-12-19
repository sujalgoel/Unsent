import { gmailRequest } from '../api/index.ts';
import { addressOf, headerValue } from '../mail/index.ts';
import type { Account, GmailMessage } from '../types/index.ts';

interface Meta extends GmailMessage {
	internalDate?: string;
}

// Refuse a reply to an old message when someone else has written in the thread
// since: the reply would ignore what they said. Drafts and my own mail don't count.
export async function assertNotStale(
	account: Account,
	threadId: string,
	messageId: string,
	mine: readonly string[],
): Promise<void> {
	const t = await gmailRequest<{ messages?: Meta[] }>(
		account,
		`/threads/${threadId}`,
		{
			query: { format: 'metadata', metadataHeaders: ['From', 'Subject'] },
		},
	);
	const all = t.messages ?? [];
	const named = all.find((m) => m.id === messageId);
	const own = new Set(mine.map((a) => a.toLowerCase()));
	const newer = all.filter(
		(m) =>
			Number(m.internalDate) > Number(named?.internalDate ?? 0) &&
			!m.labelIds?.includes('DRAFT') &&
			!own.has(addressOf(headerValue(m, 'From'))),
	);
	const last = newer.at(-1);
	if (last)
		throw new Error(
			`A newer message is in this thread (${last.id}, from ${headerValue(last, 'From')}). Reply to that one with --reply ${last.id}, or pass --force.`,
		);
}
