import { gmailRequest } from '../api/index.ts';
import type {
	Account,
	AttachmentFile,
	AttachmentInfo,
} from '../types/index.ts';
import { mimeTypeFor } from './mime-type-for.ts';

// Fetch a message's attachments as files ready to attach to a new draft.
export async function downloadAttachments(
	account: Account,
	messageId: string,
	infos: readonly AttachmentInfo[],
): Promise<AttachmentFile[]> {
	const out: AttachmentFile[] = [];
	for (const a of infos) {
		const { data } = await gmailRequest<{ data: string }>(
			account,
			`/messages/${messageId}/attachments/${a.attachmentId}`,
		);
		out.push({
			filename: a.filename,
			mimeType: a.mimeType ?? mimeTypeFor(a.filename),
			data: Buffer.from(data, 'base64url'),
		});
	}
	return out;
}
