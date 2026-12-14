import { gmailRequest } from '../api/index.ts';
import type { Account, AttachmentFile, ExistingDraft } from '../types/index.ts';
import { mimeTypeFor } from './mime-type-for.ts';

// Download the draft's current attachments, leaving out the ones named in
// `remove`. Naming a file the draft doesn't have is an error, not a silent no-op.
export async function keepAttachments(
	account: Account,
	draft: ExistingDraft,
	remove: readonly string[],
): Promise<AttachmentFile[]> {
	const names = draft.attachments.map((a) => a.filename);
	const missing = remove.filter((name) => !names.includes(name));
	if (missing.length)
		throw new Error(
			`The draft has no attachment named ${missing.join(', ')}. It has: ${names.join(', ') || 'none'}.`,
		);
	const kept = draft.attachments.filter((a) => !remove.includes(a.filename));
	return Promise.all(
		kept.map(async (a) => {
			const { data } = await gmailRequest<{ data: string }>(
				account,
				`/messages/${draft.messageId}/attachments/${a.attachmentId}`,
			);
			return {
				filename: a.filename,
				mimeType: a.mimeType ?? mimeTypeFor(a.filename),
				data: Buffer.from(data, 'base64url'),
			};
		}),
	);
}
