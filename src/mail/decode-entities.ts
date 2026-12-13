const NAMED: Record<string, string> = {
	nbsp: ' ',
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	'#39': "'",
};

// Turn HTML entities (&amp; &#39; &nbsp; ...) back into plain characters.
export function decodeEntities(text: string | undefined): string {
	return (text ?? '')
		.replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n)))
		.replace(
			/&(nbsp|amp|lt|gt|quot|#39);/g,
			(_, name: string) => NAMED[name] ?? '',
		);
}
