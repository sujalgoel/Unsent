import type { GmailMessage } from '../types/index.ts';

// The value of one header (case-insensitive name), or '' when it is missing.
export function headerValue(message: GmailMessage, name: string): string {
	const want = name.toLowerCase();
	const hit = (message.payload?.headers ?? []).find(
		(h) => h.name.toLowerCase() === want,
	);
	return hit?.value ?? '';
}
