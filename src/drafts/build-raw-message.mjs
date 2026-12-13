import { encodeHeader } from './encode-header.mjs';

// A plain-text email in the base64url form the Gmail API expects for drafts.
export function buildRawMessage(fields) {
	const { from, to, cc, bcc, subject, body, inReplyTo, references } = fields;
	const lines = [
		`From: ${from}`,
		`To: ${to}`,
		cc && `Cc: ${cc}`,
		bcc && `Bcc: ${bcc}`,
		`Subject: ${encodeHeader(subject)}`,
		inReplyTo && `In-Reply-To: ${inReplyTo}`,
		references && `References: ${references}`,
		'MIME-Version: 1.0',
		'Content-Type: text/plain; charset="UTF-8"',
		'Content-Transfer-Encoding: base64',
		'',
		Buffer.from(body ?? '', 'utf8')
			.toString('base64')
			.replace(/.{76}/g, '$&\r\n'),
	].filter((line) => typeof line === 'string');
	return Buffer.from(lines.join('\r\n')).toString('base64url');
}
