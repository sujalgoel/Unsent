import { randomBytes } from 'node:crypto';
import type { RawMessageFields } from '../types/index.ts';
import { base64Part } from './base64-part.ts';
import { encodeHeader } from './encode-header.ts';
import { textToHtml } from './text-to-html.ts';

// An email with a plain-text and an HTML version, in the base64url form the
// Gmail API expects for drafts.
export function buildRawMessage(f: RawMessageFields): string {
	const body = f.body ?? '';
	const boundary = `b_${randomBytes(12).toString('hex')}`;
	const lines = [
		`From: ${f.from}`,
		`To: ${f.to}`,
		f.cc && `Cc: ${f.cc}`,
		f.bcc && `Bcc: ${f.bcc}`,
		`Subject: ${encodeHeader(f.subject)}`,
		f.inReplyTo && `In-Reply-To: ${f.inReplyTo}`,
		f.references && `References: ${f.references}`,
		'MIME-Version: 1.0',
		`Content-Type: multipart/alternative; boundary="${boundary}"`,
		'',
		`--${boundary}`,
		base64Part('text/plain', body),
		`--${boundary}`,
		base64Part('text/html', textToHtml(body)),
		`--${boundary}--`,
	].filter((line): line is string => typeof line === 'string');
	return Buffer.from(lines.join('\r\n')).toString('base64url');
}
