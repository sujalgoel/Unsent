import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { fullMessage } from '../mail/index.ts';
import type { FullMessage, GmailMessage } from '../types/index.ts';

// gmail message <account> <messageId>: one message in full.
export async function messageCommand([
	accountName,
	messageId,
]: string[]): Promise<FullMessage> {
	if (!messageId)
		throw new Error('Usage: gmail message <account> <messageId>');
	const account = resolveAccount(accountName);
	const message = await gmailRequest<GmailMessage>(
		account,
		`/messages/${messageId}`,
		{ query: { format: 'full' } },
	);
	return fullMessage(account, message);
}
