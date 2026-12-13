import { summarizeMessage } from './summarize-message.mjs';
import { extractContent } from './extract-content.mjs';

// A whole message: the summary fields plus the full body and attachments.
export function fullMessage(account, message) {
	const { body, attachments } = extractContent(message.payload);
	return {
		...summarizeMessage(account, message),
		snippet: undefined,
		body,
		attachments,
	};
}
