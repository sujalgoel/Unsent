import type { AttachmentInfo } from './attachment-info.ts';

// A draft as it is saved in Gmail now, read back so it can be edited in place.
export interface ExistingDraft {
	messageId: string;
	threadId: string;
	to: string;
	cc: string;
	bcc: string;
	subject: string;
	inReplyTo: string;
	references: string;
	body: string;
	html: string;
	attachments: AttachmentInfo[];
}
