import { resolveAccount } from '../config/index.mjs';
import { gmailRequest } from '../api/index.mjs';
import { fullMessage } from '../mail/index.mjs';

// gmail thread <account> <threadId>: every message in the conversation.
export async function threadCommand([accountName, threadId]) {
	if (!threadId) throw new Error('Usage: gmail thread <account> <threadId>');
	const account = resolveAccount(accountName);
	const thread = await gmailRequest(account, `/threads/${threadId}`, {
		query: { format: 'full' },
	});
	return {
		account: account.email,
		threadId: thread.id,
		messages: (thread.messages ?? []).map((m) => fullMessage(account, m)),
	};
}
