import type { AttachmentInfo, GmailPart } from '../types/index.ts';
import { htmlToText } from './html-to-text.ts';

const MAX_PARTS = 500; // a fixed ceiling on how many MIME parts are walked

interface Found {
	plain: string;
	html: string;
	attachments: AttachmentInfo[];
}

const decode = (data: string): string =>
	Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString(
		'utf8',
	);

function attachmentOf(part: GmailPart): AttachmentInfo | undefined {
	const id = part.body?.attachmentId;
	if (!part.filename || !id) return undefined;
	return {
		filename: part.filename,
		mimeType: part.mimeType,
		size: part.body?.size,
		attachmentId: id,
	};
}

// Keep the first text/plain and the first text/html body seen.
function collectText(part: GmailPart, found: Found): void {
	const data = part.body?.data;
	if (!data) return;
	if (part.mimeType === 'text/plain' && !found.plain)
		found.plain = decode(data);
	if (part.mimeType === 'text/html' && !found.html) found.html = decode(data);
}

// The plain-text body (HTML converted when there is no text part), the
// original HTML (if any) and the attachment list of one message payload.
export function extractContent(payload: GmailPart | undefined): {
	body: string;
	html: string;
	attachments: AttachmentInfo[];
} {
	const found: Found = { plain: '', html: '', attachments: [] };
	const stack: GmailPart[] = payload ? [payload] : []; // depth-first, in order
	for (let seen = 0; stack.length > 0 && seen < MAX_PARTS; seen++) {
		const part = stack.pop();
		if (!part) break;
		const attachment = attachmentOf(part);
		if (attachment) found.attachments.push(attachment);
		else collectText(part, found);
		stack.push(...[...(part.parts ?? [])].reverse());
	}
	const body = (found.plain || htmlToText(found.html)).trim();
	return { body, html: found.html, attachments: found.attachments };
}
