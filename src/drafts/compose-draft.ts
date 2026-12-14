import type {
	Account,
	ComposedDraft,
	DraftInput,
	ReplyInfo,
} from '../types/index.ts';
import { buildRawMessage } from './build-raw-message.ts';
import { readAttachments } from './read-attachments.ts';
import { replyContext } from './reply-context.ts';

// Reply headers and thread when answering a message; nothing for a new email.
async function contextFor(
	account: Account,
	input: DraftInput,
): Promise<Partial<ReplyInfo>> {
	if (input.removeAttachments.length)
		throw new Error(
			'--remove-attach is for update-draft; a new draft has no files yet.',
		);
	return input.replyToMessageId
		? replyContext(account, input.replyToMessageId)
		: {};
}

// The Gmail draft resource for a new email or, with replyToMessageId, a
// reply. An explicit to/subject wins over the values taken from the original.
export async function composeDraft(
	account: Account,
	input: DraftInput,
): Promise<ComposedDraft> {
	const ctx = await contextFor(account, input);
	const to = input.to ?? ctx.to;
	if (!to)
		throw new Error(
			'A draft needs --to, or --reply <messageId> to answer a message.',
		);
	const subject = input.subject ?? ctx.subject ?? '';
	const attachments = readAttachments(input.attachments);
	const raw = buildRawMessage({
		from: account.email,
		to,
		cc: input.cc,
		bcc: input.bcc,
		subject,
		body: input.body,
		inReplyTo: ctx.inReplyTo,
		references: ctx.references,
		attachments,
	});
	const message = ctx.threadId ? { raw, threadId: ctx.threadId } : { raw };
	const files = attachments.map((a) => a.filename);
	return { message, to, subject, threadId: ctx.threadId, files };
}
