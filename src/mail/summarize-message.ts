import type { Account, GmailMessage, MessageSummary } from '../types/index.ts';
import { headerValue } from './header-value.ts';
import { decodeEntities } from './decode-entities.ts';
import { threadUrl } from './thread-url.ts';

// The fields a search result needs: who, when, subject and a short snippet.
export function summarizeMessage(
	account: Account,
	message: GmailMessage,
): MessageSummary {
	return {
		account: account.email,
		id: message.id,
		threadId: message.threadId,
		date: headerValue(message, 'Date'),
		from: headerValue(message, 'From'),
		to: headerValue(message, 'To'),
		cc: headerValue(message, 'Cc') || undefined,
		subject: headerValue(message, 'Subject'),
		snippet: decodeEntities(message.snippet),
		labels: message.labelIds,
		link: threadUrl(account.email, message.threadId),
	};
}
