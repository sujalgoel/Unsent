type Rec = Record<string, unknown>;

// One value by a dotted path ("headers.List-Id", "created.id").
function at(r: Rec, path: string): unknown {
	let v: unknown = r;
	for (const k of path.split('.'))
		v = typeof v === 'object' && v !== null ? (v as Rec)[k] : undefined;
	return v;
}

// Keep only the named fields of each row, in that order. A field a row doesn't
// have is null, so every row has the same keys (JSON would drop undefined).
export function pickFields(
	rows: readonly Rec[],
	fields: readonly string[],
): Rec[] {
	return rows.map((r) =>
		Object.fromEntries(fields.map((f) => [f, at(r, f) ?? null])),
	);
}
