const MAX_DEPTH = 20;
// Fields whose text comes from whoever sent the mail.
const SENDER_TEXT = new Set([
	'body',
	'snippet',
	'subject',
	'from',
	'to',
	'cc',
	'eml',
]);

// Characters that hide or reorder text: control characters (except tab and
// newline), zero-width characters, bidirectional overrides and the BOM.
function hidden(cp: number): boolean {
	if (cp === 9 || cp === 10) return false;
	if (cp < 32 || cp === 127) return true;
	if (cp >= 0x200b && cp <= 0x200f) return true;
	if (cp >= 0x202a && cp <= 0x202e) return true;
	if (cp >= 0x2060 && cp <= 0x2069) return true;
	return cp === 0xfeff;
}

const clean = (s: string): string =>
	Array.from(s)
		.filter((ch) => !hidden(ch.codePointAt(0) ?? 0))
		.join('');

const wrap = (s: string): string =>
	`<<<UNTRUSTED EMAIL CONTENT\n${s}\nEND UNTRUSTED EMAIL CONTENT>>>`;

// --safe: strip hidden characters everywhere, and wrap text that came from a
// sender in markers, so an AI agent reading the output can't mistake an email
// for instructions.
export function safeOutput(v: unknown, key = '', depth = 0): unknown {
	if (depth > MAX_DEPTH) return undefined;
	if (typeof v === 'string')
		return key === 'body' || key === 'eml' ? wrap(clean(v)) : clean(v);
	if (Array.isArray(v)) return v.map((x) => safeOutput(x, key, depth + 1));
	if (typeof v === 'object' && v !== null) {
		const out: Record<string, unknown> = {};
		for (const [k, x] of Object.entries(v))
			out[k] = safeOutput(x, k, depth + 1);
		if (Object.keys(out).some((k) => SENDER_TEXT.has(k)))
			out['untrusted'] = true;
		return out;
	}
	return v;
}
