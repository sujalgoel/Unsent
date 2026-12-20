import type { FlagSpec } from '../types/index.ts';

// One flag description; `value` names what it takes, `repeat` if it can repeat.
export function flag(
	name: string,
	help: string,
	value?: string,
	repeat?: boolean,
): FlagSpec {
	return {
		name,
		help,
		...(value ? { value } : {}),
		...(repeat ? { repeat } : {}),
	};
}
