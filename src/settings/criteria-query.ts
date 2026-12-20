import type { FilterCriteria } from '../types/index.ts';

const group = (v: string) => (/\s/.test(v) ? `(${v})` : v);

// A filter's criteria as a Gmail search, to see what it would catch.
export function criteriaQuery(c: FilterCriteria): string {
	const parts: string[] = [];
	if (c.from) parts.push(`from:${group(c.from)}`);
	if (c.to) parts.push(`to:${group(c.to)}`);
	if (c.subject) parts.push(`subject:${group(c.subject)}`);
	if (c.query) parts.push(c.query);
	if (c.negatedQuery) parts.push(`-{${c.negatedQuery}}`);
	if (c.hasAttachment) parts.push('has:attachment');
	if (c.size)
		parts.push(
			`${c.sizeComparison === 'smaller' ? 'smaller' : 'larger'}:${String(c.size)}`,
		);
	return parts.join(' ');
}
