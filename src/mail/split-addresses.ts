// Split an address header ("A <a@x>, \"B, Jr\" <b@x>, c@x") into entries,
// respecting commas inside quotes and angle brackets.
export function splitAddresses(header: string): string[] {
	const out: string[] = [];
	let cur = '',
		quoted = false,
		angle = 0;
	for (const ch of header) {
		if (ch === '"') quoted = !quoted;
		else if (ch === '<' && !quoted) angle++;
		else if (ch === '>' && !quoted) angle = Math.max(0, angle - 1);
		if (ch === ',' && !quoted && !angle) {
			if (cur.trim()) out.push(cur.trim());
			cur = '';
		} else cur += ch;
	}
	if (cur.trim()) out.push(cur.trim());
	return out;
}
