// A whole number from a --max style flag, kept between 1 and the ceiling.
export function limitFromFlag(
	value: string | true | undefined,
	fallback: number,
	ceiling: number,
): number {
	const n = typeof value === 'string' ? Number(value) : fallback;
	return Math.min(Math.max(1, Number.isFinite(n) ? n : fallback), ceiling);
}
