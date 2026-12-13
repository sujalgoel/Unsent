// A header value safe for email: plain ASCII as is, anything else UTF-8 encoded.
export function encodeHeader(text) {
	const value = String(text ?? '');
	if (/^[\x20-\x7e]*$/.test(value)) return value;
	return `=?UTF-8?B?${Buffer.from(value).toString('base64')}?=`;
}
