import type { FullMessage } from '../types/index.ts';

// The thread as text the model reads: one block per message, oldest first.
export function threadText(
	messages: FullMessage[],
	maxChars = 400_000,
): string {
	const parts = messages.map(
		(m) =>
			`From: ${m.from}\nTo: ${m.to}\nDate: ${m.date}\nSubject: ${m.subject}\n\n${m.body}`,
	);
	const text = parts.join('\n\n-----\n\n');
	if (text.length > maxChars)
		throw new Error(
			`This thread is ${String(text.length)} characters, more than one summary request takes (${String(maxChars)}). Summarize fewer messages with --last N.`,
		);
	return text;
}
