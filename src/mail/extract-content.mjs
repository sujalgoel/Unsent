import { htmlToText } from './html-to-text.mjs';

const MAX_PARTS = 500; // a fixed ceiling on how many MIME parts are walked

const decode = (data) =>
	Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString(
		'utf8',
	);

const isAttachment = (part) =>
	Boolean(part.filename && part.body?.attachmentId);

const attachmentOf = (part) => ({
	filename: part.filename,
	mimeType: part.mimeType,
	size: part.body.size,
	attachmentId: part.body.attachmentId,
});

// Keep the first text/plain and the first text/html body seen.
function collectText(part, found) {
	if (!part.body?.data) return;
	if (part.mimeType === 'text/plain' && !found.plain)
		found.plain = decode(part.body.data);
	if (part.mimeType === 'text/html' && !found.html)
		found.html = decode(part.body.data);
}

// The plain-text body (HTML converted when there is no text part) and the
// attachment list of one message payload.
export function extractContent(payload) {
	const found = { plain: '', html: '', attachments: [] };
	const stack = payload ? [payload] : []; // depth-first, document order
	for (let seen = 0; stack.length && seen < MAX_PARTS; seen++) {
		const part = stack.pop();
		if (isAttachment(part)) found.attachments.push(attachmentOf(part));
		else collectText(part, found);
		stack.push(...[...(part.parts ?? [])].reverse());
	}
	const body = (found.plain || htmlToText(found.html)).trim();
	return { body, attachments: found.attachments };
}
