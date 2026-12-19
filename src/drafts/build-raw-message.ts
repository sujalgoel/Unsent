import { randomBytes } from 'node:crypto';
import type { AttachmentFile, RawMessageFields } from '../types/index.ts';
import { attachmentPart } from './attachment-part.ts';
import { base64Part } from './base64-part.ts';
import { encodeHeader } from './encode-header.ts';
import { textToHtml } from './text-to-html.ts';

const newBoundary = (): string => `b_${randomBytes(12).toString('hex')}`;

// The parts joined under one multipart Content-Type.
const multipart = (type: string, parts: string[]): string => {
	const b = newBoundary();
	return [
		`Content-Type: multipart/${type}; boundary="${b}"`,
		'',
		...parts.map((part) => `--${b}\r\n${part}`),
		`--${b}--`,
	].join('\r\n');
};

const headerLines = (f: RawMessageFields): string[] =>
	[
		`From: ${f.from}`,
		f.to && `To: ${f.to}`,
		f.cc && `Cc: ${f.cc}`,
		f.bcc && `Bcc: ${f.bcc}`,
		`Subject: ${encodeHeader(f.subject)}`,
		f.inReplyTo && `In-Reply-To: ${f.inReplyTo}`,
		f.references && `References: ${f.references}`,
		'MIME-Version: 1.0',
	].filter((line): line is string => typeof line === 'string');

// An email with a plain-text and an HTML version, plus any attachments, in
// the base64url form the Gmail API expects for drafts.
export function buildRawMessage(f: RawMessageFields): string {
	const body = f.body ?? '';
	const text = multipart('alternative', [
		base64Part('text/plain', body),
		base64Part('text/html', f.html ?? textToHtml(body)),
	]);
	const files: AttachmentFile[] = f.attachments ?? [];
	const content = files.length
		? multipart('mixed', [text, ...files.map(attachmentPart)])
		: text;
	return Buffer.from([...headerLines(f), content].join('\r\n')).toString(
		'base64url',
	);
}
