// The sign-in code from the address Google sent the browser back to, checking
// it belongs to this sign-in. Accepts the full address or just the code.
export function codeFromRedirect(text: string, state: string): string {
	const t = text.trim();
	if (
		!t.includes('code=') &&
		!t.includes('error=') &&
		/^[\w/.-]{10,}$/.test(t)
	)
		return t;
	const url = new URL(
		t.startsWith('http') ? t : `http://x/?${t.replace(/^.*\?/, '')}`,
	);
	const error = url.searchParams.get('error');
	if (error) throw new Error(`Google sign-in failed: ${error}`);
	const code = url.searchParams.get('code');
	if (!code)
		throw new Error(
			'That address has no sign-in code in it. Paste the whole address from the browser bar.',
		);
	if (url.searchParams.get('state') !== state)
		throw new Error(
			'That sign-in answer is from a different sign-in. Open the new link and try again.',
		);
	return code;
}
