// One MIME part of a Gmail message payload (the API's MessagePart).
export interface GmailPart {
	mimeType?: string;
	filename?: string;
	headers?: { name: string; value: string }[];
	body?: { data?: string; attachmentId?: string; size?: number };
	parts?: GmailPart[];
}
