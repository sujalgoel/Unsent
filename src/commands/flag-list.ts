import type { Flags } from '../types/index.ts';

// Every value of a flag that can be repeated, like --attach.
export function flagList(value: Flags[string] | undefined): string[] {
	if (Array.isArray(value)) return value;
	return typeof value === 'string' ? [value] : [];
}
