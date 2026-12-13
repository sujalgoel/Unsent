import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { fullMessage } from '../mail/index.ts';
import type { FullMessage, GmailMessage } from '../types/index.ts';

// gmail thread <account> <threadId>: every message in the conversation.
export async function threadCommand([
	accountName,
	threadId,
]: string[]): Promise<{
	account: string;
	threadId: string;
	messages: FullMessage[];
}> {
	if (!threadId) throw new Error('Usage: gmail thread <account> <threadId>');
	const account = resolveAccount(accountName);
	const thread = await gmailRequest<{
		id: string;
		messages?: GmailMessage[];
	}>(account, `/threads/${threadId}`, { query: { format: 'full' } });
	return {
		account: account.email,
		threadId: thread.id,
		messages: (thread.messages ?? []).map((m) => fullMessage(account, m)),
	};
}
