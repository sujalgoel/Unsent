import { listAccounts, resolveAccount } from '../config/index.ts';
import { searchAccount, searchOptionsFromFlags } from '../search/index.ts';
import type { Flags, SearchRow } from '../types/index.ts';
import { flagText } from '../flags/index.ts';

const time = (r: SearchRow): number =>
	'date' in r ? Date.parse(r.date) || 0 : 0;

// gmail search "<query>" [--account a] [--max n] [--all] [--page-token t]
//   [--headers List-Id,...] [--body] [--max-body n]
// Every linked account unless one is named (or GMAIL_ACCOUNT is set), newest first.
export async function searchCommand(
	[query = '']: string[],
	flags: Flags,
): Promise<SearchRow[]> {
	const named = flagText(flags.account);
	const opt = searchOptionsFromFlags(flags);
	if (opt.pageToken && !named)
		throw new Error('--page-token belongs to one account: add --account.');
	const accounts = named ? [resolveAccount(named)] : listAccounts();
	const results = await Promise.all(
		accounts.map((a) => searchAccount(a, query, opt)),
	);
	return results.flat().sort((a, b) => time(b) - time(a));
}
