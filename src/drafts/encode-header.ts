// A header value safe for email: plain ASCII as is, anything else UTF-8 encoded.
export function encodeHeader(text: string | undefined): string {
	const value = text ?? '';
	if (/^[\x20-\x7e]*$/.test(value)) return value;
	return `=?UTF-8?B?${Buffer.from(value).toString('base64')}?=`;
}
