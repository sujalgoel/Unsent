import { flagText } from '../flags/index.ts';
import { listIds } from '../search/index.ts';
import { stdin } from '../util/index.ts';
import type { Account, Flags } from '../types/index.ts';

const MAX_IDS = 5000; // a fixed ceiling on how many messages one command changes

const SEARCH = {
	max: 500,
	pageToken: undefined,
	headers: [],
	body: false,
	maxBody: 0,
};

// Gmail ids are letters, digits, "-" and "_"; anything else is a mistake or a trick.
function checkIds(ids: string[]): void {
	const bad = ids.find((id) => !/^[A-Za-z0-9_-]+$/.test(id));
	if (bad) throw new Error(`Not a valid Gmail id: ${bad}`);
}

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
		const all = flags.all === true;
		ids = (await listIds(account, query, { ...SEARCH, all })).ids;
	} else if (args.length === 1 && args[0] === '-') {
		ids = stdin.read().split(/\s+/).filter(Boolean);
	} else ids = args;
	// a search that matches nothing is a normal "nothing to do", not a mistake
	if (!ids.length && !query)
		throw new Error(
			'No messages: pass ids, "-" to read them from stdin, or --query "<search>".',
		);
	checkIds(ids);
	if (ids.length > MAX_IDS)
		throw new Error(
			`${ids.length} messages is more than ${MAX_IDS}; narrow the search.`,
		);
	return [...new Set(ids)];
}
