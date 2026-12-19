import { flagText, limitFromFlag } from '../flags/index.ts';
import type { Flags, SearchOptions } from '../types/index.ts';

const MAX_PER_PAGE = 100;

// --max, --all, --page-token, --headers a,b, --body, --max-body n
export function searchOptionsFromFlags(flags: Flags): SearchOptions {
	const headers = (flagText(flags.headers) ?? '')
		.split(',')
		.map((h) => h.trim())
		.filter(Boolean);
	return {
		max: limitFromFlag(flags.max, 15, MAX_PER_PAGE),
		all: flags.all === true,
		pageToken: flagText(flags['page-token']),
		headers,
		body: flags.body === true,
		maxBody: Number(flagText(flags['max-body']) ?? 0) || 0,
	};
}
