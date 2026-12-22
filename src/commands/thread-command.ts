import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { flagText } from '../flags/index.ts';
import { fullMessage, threadUrl, trimBody } from '../mail/index.ts';
import type { Flags, GmailMessage } from '../types/index.ts';

// unsent thread <account> <threadId> [--max-body n]: every message in the conversation.
export async function threadCommand(
	[accountName, threadId]: string[],
	flags: Flags,
) {
	if (!threadId) throw new Error('Usage: unsent thread <account> <threadId>');
	const account = resolveAccount(accountName);
	const maxBody = Number(flagText(flags['max-body']) ?? 0) || 0;
	const thread = await gmailRequest<{
		id: string;
		messages?: GmailMessage[];
	}>(account, `/threads/${threadId}`, { query: { format: 'full' } });
	return {
		account: account.email,
		threadId: thread.id,
		link: threadUrl(account.email, thread.id),
		messages: (thread.messages ?? []).map((m) => {
			const full = fullMessage(account, m);
			return { ...full, body: trimBody(full.body, maxBody) };
		}),
	};
}
