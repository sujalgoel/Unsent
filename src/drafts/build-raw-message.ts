import type { RawMessageFields } from '../types/index.ts';
import { encodeHeader } from './encode-header.ts';

// A plain-text email in the base64url form the Gmail API expects for drafts.
export function buildRawMessage(f: RawMessageFields): string {
	const body = Buffer.from(f.body ?? '', 'utf8')
		.toString('base64')
		.replace(/.{76}/g, '$&\r\n');
	const lines = [
		`From: ${f.from}`,
		`To: ${f.to}`,
		f.cc && `Cc: ${f.cc}`,
		f.bcc && `Bcc: ${f.bcc}`,
		`Subject: ${encodeHeader(f.subject)}`,
		f.inReplyTo && `In-Reply-To: ${f.inReplyTo}`,
		f.references && `References: ${f.references}`,
		'MIME-Version: 1.0',
		'Content-Type: text/plain; charset="UTF-8"',
		'Content-Transfer-Encoding: base64',
		'',
		body,
	].filter((line): line is string => typeof line === 'string');
	return Buffer.from(lines.join('\r\n')).toString('base64url');
}
