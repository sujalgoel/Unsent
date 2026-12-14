// The fields a draft can be built from. Replies fill to/subject themselves.
// When editing, anything left undefined keeps the draft's current value.
export interface DraftInput {
	to?: string | undefined;
	cc?: string | undefined;
	bcc?: string | undefined;
	subject?: string | undefined;
	body?: string | undefined;
	replyToMessageId?: string | undefined;
	attachments: string[]; // file paths to add
	removeAttachments: string[]; // attachment file names to drop (editing only)
}
