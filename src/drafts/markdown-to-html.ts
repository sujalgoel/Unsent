const esc = (s: string): string =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Inline marks on an already-escaped line: `code`, **bold**, *italic*, [text](url).
function inline(s: string): string {
	return s
		.replace(/`([^`]+)`/g, '<code>$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
		.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
		.replace(
			/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
			'<a href="$2">$1</a>',
		);
}

// One block (paragraph, heading or list) of Markdown as HTML.
function block(b: string): string {
	const lines = b.split('\n');
	const h = /^(#{1,3})\s+(.*)$/.exec(b);
	if (h && lines.length === 1)
		return `<h${h[1]?.length ?? 1}>${inline(esc(h[2] ?? ''))}</h${h[1]?.length ?? 1}>`;
	if (lines.every((l) => /^\s*[-*]\s+/.test(l)))
		return `<ul>${lines.map((l) => `<li>${inline(esc(l.replace(/^\s*[-*]\s+/, '')))}</li>`).join('')}</ul>`;
	if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l)))
		return `<ol>${lines.map((l) => `<li>${inline(esc(l.replace(/^\s*\d+[.)]\s+/, '')))}</li>`).join('')}</ol>`;
	return `<p>${lines.map((l) => inline(esc(l))).join('<br>')}</p>`;
}

// A small, dependency-free Markdown subset for draft bodies: headings, lists,
// paragraphs, bold, italic, code and links. Anything else stays plain text.
export function markdownToHtml(md: string): string {
	const blocks = md
		.replace(/\r\n/g, '\n')
		.trim()
		.split(/\n{2,}/);
	return `<div dir="ltr">${blocks.map(block).join('')}</div>`;
}
