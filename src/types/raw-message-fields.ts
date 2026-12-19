import type { AttachmentFile } from './attachment-file.ts';

// The headers, body and attachments of an email to encode for the Gmail API.
export interface RawMessageFields {
	from: string;
	to?: string | undefined; // a draft may have no recipient yet
	cc?: string | undefined;
	bcc?: string | undefined;
	subject?: string | undefined;
	body?: string | undefined;
	html?: string | undefined; // keeps a draft's own HTML; made from body when absent
	inReplyTo?: string | undefined;
	references?: string | undefined;
	attachments?: AttachmentFile[] | undefined;
}
