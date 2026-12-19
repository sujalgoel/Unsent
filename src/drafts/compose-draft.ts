import type {
	Account,
	AttachmentFile,
	ComposedDraft,
	DraftInput,
	RawMessageFields,
	ReplyInfo,
	SendAs,
} from '../types/index.ts';
import { assertAttachmentsFit } from './assert-attachments-fit.ts';
import { assertNotStale } from './assert-not-stale.ts';
import { buildRawMessage } from './build-raw-message.ts';
import { draftBody } from './draft-body.ts';
import { fromHeader } from './from-header.ts';
import { latestMessageId } from './latest-message-id.ts';
import { listSendAs } from './list-send-as.ts';
import { pickSendAs } from './pick-send-as.ts';
import { readAttachments } from './read-attachments.ts';
import { replyAllRecipients } from './reply-all-recipients.ts';
import { replyContext } from './reply-context.ts';

interface Pieces {
	ctx: ReplyInfo | undefined;
	sendAs: SendAs;
	mine: string[]; // every address that is "me" on this account
}

// Who we are (send-as), and what we're answering, checked for newer messages.
async function gather(account: Account, input: DraftInput): Promise<Pieces> {
	if (input.removeAttachments.length)
		throw new Error(
			'--remove-attach is for update-draft; a new draft has no files yet.',
		);
	const list = await listSendAs(account);
	const sendAs = pickSendAs(list, input.from);
	const mine = [account.email, ...list.map((s) => s.email)];
	const target =
		input.replyToMessageId ??
		(input.replyThreadId
			? await latestMessageId(account, input.replyThreadId)
			: undefined);
	if (!target) return { ctx: undefined, sendAs, mine };
	const ctx = await replyContext(account, target);
	if (!input.force)
		await assertNotStale(account, ctx.threadId, ctx.messageId, mine);
	return { ctx, sendAs, mine };
}

// To/Cc: what was passed wins; a reply fills the sender, reply-all the rest.
function recipients(
	input: DraftInput,
	p: Pieces,
): { to?: string | undefined; cc?: string | undefined } {
	if (!p.ctx) return { to: input.to, cc: input.cc };
	const auto = input.replyAll
		? replyAllRecipients(p.ctx, p.mine)
		: { to: p.ctx.to, cc: undefined };
	return { to: input.to ?? auto.to, cc: input.cc ?? auto.cc };
}

// The files to attach: the ones passed plus any carried over by a forward.
function allFiles(
	input: DraftInput,
	carried: AttachmentFile[],
): AttachmentFile[] {
	const files = [...readAttachments(input.attachments), ...carried];
	assertAttachmentsFit(
		files.length,
		files.reduce((n, a) => n + a.data.length, 0),
	);
	return files;
}

// The encoded message: headers (with reply threading), text, HTML and files.
function encode(p: Pieces, input: DraftInput, f: RawMessageFields): string {
	return buildRawMessage({
		...f,
		from: fromHeader(p.sendAs),
		bcc: input.bcc,
		inReplyTo: p.ctx?.inReplyTo,
		references: p.ctx?.references,
	});
}

// The Gmail draft resource for a new email, a reply (to a message or the
// newest in a thread) or a forward. Nothing is sent.
export async function composeDraft(
	account: Account,
	input: DraftInput,
): Promise<ComposedDraft> {
	const p = await gather(account, input);
	const { to, cc } = recipients(input, p);
	const b = await draftBody(account, input, p.ctx, p.sendAs);
	const subject = input.subject ?? p.ctx?.subject ?? b.subject ?? '';
	const attachments = allFiles(input, b.files);
	const fields = { from: '', to, cc, subject, body: b.text, html: b.html };
	const raw = encode(p, input, { ...fields, attachments });
	const message = p.ctx ? { raw, threadId: p.ctx.threadId } : { raw };
	const files = attachments.map((a) => a.filename);
	const threadId = p.ctx?.threadId;
	return {
		message,
		to: to ?? '',
		cc,
		from: p.sendAs.email,
		subject,
		threadId,
		files,
	};
}
