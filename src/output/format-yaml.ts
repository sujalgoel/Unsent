const MAX_DEPTH = 20; // a fixed ceiling on nesting, so a cycle can't loop forever

const PLAIN = /^[\w@./+-][\w @./+:()-]*$/;
const LOOKS_SPECIAL = /^(true|false|null|yes|no|~|-?\d[\d.e+-]*)$/i;

// A scalar as YAML: plain when safe, otherwise double-quoted JSON-style.
function scalar(v: unknown): string {
	if (v === null || v === undefined) return 'null';
	if (typeof v === 'number' || typeof v === 'boolean') return String(v);
	const s = typeof v === 'string' ? v : JSON.stringify(v);
	return PLAIN.test(s) && !LOOKS_SPECIAL.test(s) && !/: |#/.test(s)
		? s
		: JSON.stringify(s);
}

const isEmpty = (x: unknown): boolean =>
	Array.isArray(x)
		? x.length === 0
		: typeof x === 'object' && x !== null && Object.keys(x).length === 0;

function listLines(v: unknown[], indent: string, depth: number): string[] {
	if (!v.length) return [`${indent}[]`];
	return v.flatMap((item) => {
		const inner = lines(item, `${indent}  `, depth + 1);
		return [
			`${indent}- ${(inner[0] ?? '').trimStart()}`,
			...inner.slice(1),
		];
	});
}

function mapLines(v: object, indent: string, depth: number): string[] {
	const entries = Object.entries(v).filter(([, x]) => x !== undefined);
	if (!entries.length) return [`${indent}{}`];
	return entries.flatMap(([k, x]: [string, unknown]) => {
		if (typeof x === 'object' && x !== null && !isEmpty(x))
			return [
				`${indent}${scalar(k)}:`,
				...lines(x, `${indent}  `, depth + 1),
			];
		const shown = Array.isArray(x)
			? '[]'
			: typeof x === 'object' && x !== null
				? '{}'
				: scalar(x);
		return [`${indent}${scalar(k)}: ${shown}`];
	});
}

function lines(v: unknown, indent: string, depth: number): string[] {
	if (depth > MAX_DEPTH) return [`${indent}...`];
	if (Array.isArray(v)) return listLines(v as unknown[], indent, depth);
	if (typeof v === 'object' && v !== null) return mapLines(v, indent, depth);
	return [`${indent}${scalar(v)}`];
}

// Any JSON-like value as YAML (block style, no anchors).
export function formatYaml(v: unknown): string {
	return lines(v, '', 0).join('\n');
}
