import type { AttachmentFile } from '../types/index.ts';

// name="x.pdf" for plain ASCII names; RFC 2231 UTF-8 form for anything else.
const nameParam = (name: string): string =>
	/^[\x20-\x7e]+$/.test(name) && !/["\\]/.test(name)
		? `="${name}"`
		: `*=UTF-8''${encodeURIComponent(name)}`;

// One file as a MIME attachment part, base64 encoded in 76-character lines.
export function attachmentPart(file: AttachmentFile): string {
	const name = nameParam(file.filename);
	return [
		`Content-Type: ${file.mimeType}; name${name}`,
		`Content-Disposition: attachment; filename${name}`,
		'Content-Transfer-Encoding: base64',
		'',
		file.data.toString('base64').replace(/.{76}/g, '$&\r\n'),
	].join('\r\n');
}
