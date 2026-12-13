// The value of one header (case-insensitive name), or '' when it is missing.
export function headerValue(message, name) {
	const want = name.toLowerCase();
	const hit = (message.payload?.headers ?? []).find(
		(h) => h.name.toLowerCase() === want,
	);
	return hit?.value ?? '';
}
