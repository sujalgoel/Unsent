// The bare, lower-case email inside an address entry ("Ann <Ann@X.com>" -> "ann@x.com").
export function addressOf(entry: string): string {
	const m = /<([^>]+)>/.exec(entry);
	return (m?.[1] ?? entry).trim().toLowerCase();
}
