// One MIME part of the given type, its UTF-8 content base64 encoded in 76-character lines.
export function base64Part(type: string, content: string): string {
	const encoded = Buffer.from(content, 'utf8')
		.toString('base64')
		.replace(/.{76}/g, '$&\r\n');
	return [
		`Content-Type: ${type}; charset="UTF-8"`,
		'Content-Transfer-Encoding: base64',
		'',
		encoded,
	].join('\r\n');
}
