const escapes: Record<string, string> = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
};

// The draft's text as simple HTML: one block per paragraph, line breaks kept.
// Gmail opens a draft that has an HTML part as a normal email; a text-only
// draft opens in plain-text mode, which hard-wraps lines at ~70 characters on send.
export function textToHtml(text: string): string {
	const safe = text.replace(/[&<>"]/g, (c) => escapes[c] ?? c);
	const paragraphs = safe
		.replace(/\r\n/g, '\n')
		.split(/\n{2,}/)
		.map((p) => `<div>${p.replace(/\n/g, '<br>')}</div>`);
	return `<div dir="ltr">${paragraphs.join('<div><br></div>')}</div>`;
}
