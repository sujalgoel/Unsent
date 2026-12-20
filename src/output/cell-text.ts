// A value as one table cell: strings as they are, lists joined with ";",
// objects as compact JSON, nothing as empty.
export function cellText(v: unknown): string {
	if (v === undefined || v === null) return '';
	if (typeof v === 'string') return v;
	if (typeof v === 'number' || typeof v === 'boolean') return String(v);
	if (
		Array.isArray(v) &&
		v.every((x) => typeof x === 'string' || typeof x === 'number')
	)
		return v.join(';');
	return JSON.stringify(v);
}
