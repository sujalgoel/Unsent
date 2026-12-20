const UNITS: Record<string, number> = {
	ms: 1,
	s: 1000,
	m: 60_000,
	h: 3_600_000,
	d: 86_400_000,
};

// "45s", "30m", "2h", "1d", "1h30m" or a bare number of seconds, as milliseconds.
export function parseDuration(text: string): number {
	const t = text.trim().toLowerCase();
	if (/^\d+(\.\d+)?$/.test(t)) return Number(t) * 1000;
	const parts = [...t.matchAll(/(\d+(?:\.\d+)?)(ms|s|m|h|d)/g)];
	if (!parts.length || parts.map((p) => p[0]).join('') !== t)
		throw new Error(
			`--timeout/--interval: "${text}" is not a duration like 45s, 30m, 2h or 1h30m.`,
		);
	return parts.reduce(
		(ms, p) => ms + Number(p[1]) * (UNITS[p[2] ?? 's'] ?? 1000),
		0,
	);
}
