import type { Account, FullMessage, GmailMessage } from '../types/index.ts';
import { summarizeMessage } from './summarize-message.ts';
import { extractContent } from './extract-content.ts';

// A whole message: the summary fields plus the full body and attachments.
export function fullMessage(
	account: Account,
	message: GmailMessage,
): FullMessage {
	const { body, attachments } = extractContent(message.payload);
	return {
		...summarizeMessage(account, message),
		snippet: undefined,
		body,
		attachments,
	};
}
