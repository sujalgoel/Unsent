import { readFileSync } from 'node:fs';

// The MCP server and the interactive shell use stdin themselves, so while
// they run, "-" (read from stdin) is refused instead of swallowing their input.
let allowed = true;

export const stdin = {
	read(): string {
		if (!allowed)
			throw new Error(
				'"-" (read from stdin) is not available here; pass the values directly.',
			);
		return readFileSync(0, 'utf8');
	},
	allow(on: boolean): void {
		allowed = on;
	},
};
