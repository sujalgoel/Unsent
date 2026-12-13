import { buildRawMessage } from './build-raw-message.mjs';
import { replyContext } from './reply-context.mjs';

// The Gmail draft resource for a new email or, with reply_to_message_id, a
// reply. Explicit to/subject win over the values taken from the original.
export async function composeDraft(account, args) {
	const ctx = args.reply_to_message_id
		? await replyContext(account, args.reply_to_message_id)
		: {};
	const to = args.to ?? ctx.to;
	if (!to)
		throw new Error(
			'A draft needs --to, or --reply <messageId> to answer a message.',
		);
	const subject = args.subject ?? ctx.subject ?? '';
	const raw = buildRawMessage({
		from: account.email,
		to,
		cc: args.cc,
		bcc: args.bcc,
		subject,
		body: args.body,
		inReplyTo: ctx.inReplyTo,
		references: ctx.references,
	});
	const message = ctx.threadId ? { raw, threadId: ctx.threadId } : { raw };
	return { message, to, subject, threadId: ctx.threadId };
}
