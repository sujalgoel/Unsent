// A simple file-name pattern ("*.pdf", "invoice-??.png") as a case-insensitive
// regular expression: * is any run of characters, ? is one character.
export function globToRegExp(glob: string): RegExp {
	const body = glob
		.split('')
		.map((c) =>
			c === '*'
				? '.*'
				: c === '?'
					? '.'
					: c.replace(/[.+^${}()|[\]\\]/g, '\\$&'),
		)
		.join('');
	return new RegExp(`^${body}$`, 'i');
}
