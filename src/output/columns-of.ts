type Rec = Record<string, unknown>;

// The columns of a table: the given fields, or every key seen, first-seen order.
export function columnsOf(
	rows: readonly Rec[],
	fields: readonly string[],
): string[] {
	if (fields.length) return [...fields];
	const cols: string[] = [];
	for (const r of rows)
		for (const k of Object.keys(r)) if (!cols.includes(k)) cols.push(k);
	return cols;
}
