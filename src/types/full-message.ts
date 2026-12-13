import type { AttachmentInfo } from './attachment-info.ts';
import type { MessageSummary } from './message-summary.ts';

// One message in full: the summary fields, the body and its attachments.
export interface FullMessage extends MessageSummary {
	body: string;
	attachments: AttachmentInfo[];
}
