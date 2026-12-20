import { readFileSync } from 'node:fs';
import { flagText } from '../flags/index.ts';
import { listIds } from '../search/index.ts';
import type { Account, Flags } from '../types/index.ts';

const MAX_IDS = 5000; // a fixed ceiling on how many messages one command changes

// The message ids a command acts on: given as arguments, "-" for stdin
// (one id per line or space-separated), or --query "<search>" (--all for every page).
export async function idsFromInput(
	account: Account,
	args: string[],
	flags: Flags,
): Promise<string[]> {
	const query = flagText(flags.query);
	let ids: string[];
	if (query) {
		const opt = {
			max: 500,
			all: flags.all === true,
			pageToken: undefined,
			headers: [],
			body: false,
			maxBody: 0,
		};
		ids = (await listIds(account, query, opt)).ids;
	} else if (args.length === 1 && args[0] === '-') {
		ids = readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
	} else ids = args;
	if (!ids.length)
		throw new Error(
			'No messages: pass ids, "-" to read them from stdin, or --query "<search>".',
		);
	if (ids.length > MAX_IDS)
		throw new Error(
			`${ids.length} messages is more than ${MAX_IDS}; narrow the search.`,
		);
	return [...new Set(ids)];
}
