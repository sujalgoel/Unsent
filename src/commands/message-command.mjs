import { resolveAccount } from '../config/index.mjs';
import { gmailRequest } from '../api/index.mjs';
import { fullMessage } from '../mail/index.mjs';

// gmail message <account> <messageId>: one message in full.
export async function messageCommand([accountName, messageId]) {
	if (!messageId)
		throw new Error('Usage: gmail message <account> <messageId>');
	const account = resolveAccount(accountName);
	const message = await gmailRequest(account, `/messages/${messageId}`, {
		query: { format: 'full' },
	});
	return fullMessage(account, message);
}
