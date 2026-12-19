import type { Flags } from '../types/index.ts';
import { flagText } from './flag-text.ts';

// A whole number from a --max style flag, kept between 1 and the ceiling.
export function limitFromFlag(
	value: Flags[string] | undefined,
	fallback: number,
	ceiling: number,
): number {
	const raw = flagText(value);
	const n = raw === undefined ? fallback : Number(raw);
	return Math.min(Math.max(1, Number.isFinite(n) ? n : fallback), ceiling);
}
