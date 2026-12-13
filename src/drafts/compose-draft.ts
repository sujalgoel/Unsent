import type {
	Account,
	ComposedDraft,
	DraftInput,
	ReplyInfo,
} from '../types/index.ts';
import { buildRawMessage } from './build-raw-message.ts';
import { replyContext } from './reply-context.ts';

// The Gmail draft resource for a new email or, with replyToMessageId, a
// reply. An explicit to/subject wins over the values taken from the original.
export async function composeDraft(
	account: Account,
	input: DraftInput,
): Promise<ComposedDraft> {
	const ctx: Partial<ReplyInfo> = input.replyToMessageId
		? await replyContext(account, input.replyToMessageId)
		: {};
	const to = input.to ?? ctx.to;
	if (!to)
		throw new Error(
			'A draft needs --to, or --reply <messageId> to answer a message.',
		);
	const subject = input.subject ?? ctx.subject ?? '';
	const raw = buildRawMessage({
		from: account.email,
		to,
		cc: input.cc,
		bcc: input.bcc,
		subject,
		body: input.body,
		inReplyTo: ctx.inReplyTo,
		references: ctx.references,
	});
	const message = ctx.threadId ? { raw, threadId: ctx.threadId } : { raw };
	return { message, to, subject, threadId: ctx.threadId };
}
