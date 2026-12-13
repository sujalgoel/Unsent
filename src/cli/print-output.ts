import { formatMessageText } from './format-message-text.ts';

type Row = Parameters<typeof formatMessageText>[0];

const isRow = (v: unknown): v is Row =>
	typeof v === 'object' && v !== null && ('id' in v || 'error' in v);

const isRowList = (v: unknown): v is Row[] =>
	Array.isArray(v) && v.length > 0 && v.every(isRow);

const hasMessages = (v: unknown): v is { messages: Row[] } =>
	typeof v === 'object' &&
	v !== null &&
	isRowList((v as { messages?: unknown }).messages);

// Print a command's result: JSON by default, readable text with --text.
export function printOutput(result: unknown, asText: boolean): void {
	if (asText && isRowList(result))
		console.log(result.map(formatMessageText).join('\n\n'));
	else if (asText && hasMessages(result))
		console.log(result.messages.map(formatMessageText).join('\n\n'));
	else console.log(JSON.stringify(result, null, 1));
}
