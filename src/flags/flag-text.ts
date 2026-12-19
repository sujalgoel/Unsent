import type { Flags } from '../types/index.ts';

// A flag's text value. If it was given more than once, the last one wins.
export function flagText(value: Flags[string] | undefined): string | undefined {
	if (Array.isArray(value)) return value.at(-1);
	return typeof value === 'string' ? value : undefined;
}
