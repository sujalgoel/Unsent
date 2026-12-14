import type {
	Account,
	AttachmentFile,
	ComposedDraft,
	DraftInput,
	ExistingDraft,
} from '../types/index.ts';
import { assertAttachmentsFit } from './assert-attachments-fit.ts';
import { buildRawMessage } from './build-raw-message.ts';
import { keepAttachments } from './keep-attachments.ts';
import { loadDraft } from './load-draft.ts';
import { readAttachments } from './read-attachments.ts';

const orNone = (value: string): string | undefined => value || undefined;

// Current attachments minus the removed ones, plus the new files.
async function attachmentsAfterEdit(
	account: Account,
	old: ExistingDraft,
	input: DraftInput,
): Promise<AttachmentFile[]> {
	const kept = await keepAttachments(account, old, input.removeAttachments);
	const files = [...kept, ...readAttachments(input.attachments)];
	const bytes = files.reduce((sum, f) => sum + f.data.length, 0);
	assertAttachmentsFit(files.length, bytes);
	return files;
}

// The body after an edit: new text if given, otherwise the draft's own text
// and HTML untouched, so a draft written in Gmail keeps its formatting.
const bodyAfterEdit = (old: ExistingDraft, input: DraftInput) =>
	input.body === undefined
		? { body: old.body, html: orNone(old.html) }
		: { body: input.body, html: undefined };

// Edit a saved draft in place: only what `input` sets changes. It stays in
// its thread with its reply headers.
export async function editDraft(
	account: Account,
	draftId: string,
	input: DraftInput,
): Promise<ComposedDraft> {
	if (input.replyToMessageId)
		throw new Error(
			"A draft can't move to another thread. Make a new one with --reply.",
		);
	const old = await loadDraft(account, draftId);
	const attachments = await attachmentsAfterEdit(account, old, input);
	const to = input.to ?? old.to;
	const subject = input.subject ?? old.subject;
	const raw = buildRawMessage({
		from: account.email,
		to,
		cc: input.cc ?? orNone(old.cc),
		bcc: input.bcc ?? orNone(old.bcc),
		subject,
		...bodyAfterEdit(old, input),
		inReplyTo: orNone(old.inReplyTo),
		references: orNone(old.references),
		attachments,
	});
	const files = attachments.map((a) => a.filename);
	const message = { raw, threadId: old.threadId };
	return { message, to, subject, threadId: old.threadId, files };
}
