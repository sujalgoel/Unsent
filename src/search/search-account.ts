import type { Account, SearchOptions, SearchRow } from '../types/index.ts';
import { mapLimit } from '../util/index.ts';
import { listIds } from './list-ids.ts';
import { readSummary } from './read-summary.ts';

const IN_FLIGHT = 8; // reads at once per account, so a big page doesn't trip rate limits

// Search one account. A failure becomes one error row, so the other accounts
// still answer. If there is another page, a row carries its token.
export async function searchAccount(
	account: Account,
	query: string,
	opt: SearchOptions,
): Promise<SearchRow[]> {
	try {
		const { ids, nextPageToken } = await listIds(account, query, opt);
		const rows: SearchRow[] = await mapLimit(ids, IN_FLIGHT, (id) =>
			readSummary(account, id, opt),
		);
		if (nextPageToken && !opt.all)
			rows.push({ account: account.email, nextPageToken });
		return rows;
	} catch (e) {
		return [{ account: account.email, error: (e as Error).message }];
	}
}
