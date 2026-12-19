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
	replyAll?: boolean; // Cc everyone else on the original
	replyThreadId?: string | undefined; // answer the newest message of this thread
	force?: boolean; // skip the stale-thread check
	dryRun?: boolean; // show what would be saved, save nothing
	quote?: boolean; // quote the original under the reply
	signature?: boolean; // add the From address's Gmail signature
	from?: string | undefined; // send-as alias for the From header
	forwardId?: string | undefined; // message to forward (as a draft)
	markdown?: boolean; // render the body as Markdown in the HTML part
}
