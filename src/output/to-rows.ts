type Rec = Record<string, unknown>;

const isRec = (v: unknown): v is Rec =>
	typeof v === 'object' && v !== null && !Array.isArray(v);

// The records a table format prints: a list as-is, a thread's messages, a
// command's file list, or the single result object as one row.
export function toRows(result: unknown): Rec[] {
	if (Array.isArray(result))
		return result.map((r) => (isRec(r) ? r : { value: r }));
	if (isRec(result)) {
		for (const key of [
			'messages',
			'files',
			'suggestions',
			'senders',
			'labels',
		])
			if (Array.isArray(result[key]))
				return (result[key] as unknown[]).map((r) =>
					isRec(r) ? r : { value: r },
				);
		return [result];
	}
	return [{ value: result }];
}
