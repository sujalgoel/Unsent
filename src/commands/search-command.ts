import { listAccounts, resolveAccount, resultCache } from '../config/index.ts';
import { searchAccount, searchOptionsFromFlags } from '../search/index.ts';
import type { Flags, SearchRow } from '../types/index.ts';
import { flagText } from '../flags/index.ts';
import { parseDuration } from '../util/index.ts';

const time = (r: SearchRow): number =>
	'date' in r ? Date.parse(r.date) || 0 : 0;

// unsent search "<query>" [--account a] [--max n] [--all] [--page-token t]
//   [--headers List-Id,...] [--body] [--max-body n] [--cache 5m]
// Every linked account unless one is named (or UNSENT_ACCOUNT is set), newest
// first. --cache reuses the same search's result while it is that young.
export async function searchCommand(
	[query = '']: string[],
	flags: Flags,
): Promise<SearchRow[]> {
	const named = flagText(flags.account);
	const opt = searchOptionsFromFlags(flags);
	if (opt.pageToken && !named)
		throw new Error('--page-token belongs to one account: add --account.');
	const accounts = named ? [resolveAccount(named)] : listAccounts();
	const cache = flagText(flags.cache);
	const key = JSON.stringify([query, accounts.map((a) => a.email), opt]);
	const hit = cache ? resultCache.get(key, parseDuration(cache)) : undefined;
	if (hit) return hit as SearchRow[];
	const results = await Promise.all(
		accounts.map((a) => searchAccount(a, query, opt)),
	);
	const rows = results.flat().sort((a, b) => time(b) - time(a));
	if (cache) resultCache.set(key, rows);
	return rows;
}
