import { formatMessageText } from './format-message-text.mjs';

const looksLikeMessages = (list) =>
	list.length > 0 && list.every((m) => m && (m.id || m.error));

// Print a command's result: JSON by default, readable text with --text.
export function printOutput(result, asText) {
	if (!asText) return console.log(JSON.stringify(result, null, 1));
	if (Array.isArray(result) && looksLikeMessages(result))
		return console.log(result.map(formatMessageText).join('\n\n'));
	if (result?.messages)
		return console.log(result.messages.map(formatMessageText).join('\n\n'));
	console.log(JSON.stringify(result, null, 1));
}
