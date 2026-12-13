import { headerValue } from './header-value.mjs';
import { decodeEntities } from './decode-entities.mjs';

// The fields a search result needs: who, when, subject and a short snippet.
export function summarizeMessage(account, message) {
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
	};
}
