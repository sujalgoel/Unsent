const esc = (s: string): string =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The original message quoted under a reply, the way Gmail does it:
// "On <date>, <sender> wrote:" then the text, as "> " lines and a blockquote.
export function quoteOriginal(
	text: string,
	from: string,
	date: string,
): { text: string; html: string } {
	const intro = `On ${date}, ${from} wrote:`;
	const lines = text.replace(/\r\n/g, '\n').trimEnd().split('\n');
	return {
		text: `\n\n${intro}\n${lines.map((l) => (l ? `> ${l}` : '>')).join('\n')}\n`,
		html:
			`<div class="gmail_quote"><div dir="ltr">${esc(intro)}</div>` +
			`<blockquote class="gmail_quote" style="margin:0 0 0 .8ex;border-left:1px solid #ccc;padding-left:1ex">` +
			`${lines.map(esc).join('<br>')}</blockquote></div>`,
	};
}
