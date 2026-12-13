const NAMED = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };

// Turn HTML entities (&amp; &#39; &nbsp; ...) back into plain characters.
export function decodeEntities(text) {
	return String(text ?? '')
		.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
		.replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (_, name) => NAMED[name]);
}
