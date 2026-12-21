type Rec = Record<string, unknown>;

const isRec = (v: unknown): v is Rec =>
	typeof v === 'object' && v !== null && !Array.isArray(v);

// Keys whose list of records is the table: a thread's messages, a command's
// files, label suggestions, senders, a stats label list, contacts, calendars,
// events. A list of plain values (a message's own `labels`) is not a table.
const LIST_KEYS = [
	'messages',
	'files',
	'suggestions',
	'senders',
	'labels',
	'contacts',
	'calendars',
	'events',
];

function listIn(result: Rec): Rec[] | undefined {
	for (const key of LIST_KEYS) {
		const v = result[key];
		if (Array.isArray(v) && v.length > 0 && v.every(isRec)) return v;
	}
	return undefined;
}

// The records a table format prints: a list as-is, the list a result carries,
// or the single result object as one row.
export function toRows(result: unknown): Rec[] {
	if (Array.isArray(result))
		return result.map((r) => (isRec(r) ? r : { value: r }));
	if (isRec(result)) return listIn(result) ?? [result];
	return [{ value: result }];
}
