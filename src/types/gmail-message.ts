import type { GmailPart } from './gmail-part.ts';

// A message as the Gmail API returns it (format=full or format=metadata).
export interface GmailMessage {
	id: string;
	threadId: string;
	snippet?: string;
	labelIds?: string[];
	payload?: GmailPart;
}
