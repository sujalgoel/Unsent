// The Gmail web link that opens one thread in the right account.
export function threadUrl(email: string, threadId: string): string {
	return `https://mail.google.com/mail/u/${encodeURIComponent(email)}/#all/${threadId}`;
}
