import { gmailRequest } from '../api/index.ts';
import { listIds } from '../search/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account, GmailMessage } from '../types/index.ts';

const MAX_SCAN = 2000; // a fixed ceiling on how many messages one report reads

export interface Scanned extends GmailMessage {
	sizeEstimate?: number;
	internalDate?: string;
}

// The newest messages matching a query (up to `max`), with the headers asked
// for, read 8 at a time.
export async function scanMessages(
	account: Account,
	query: string,
	max: number,
	headers: string[],
): Promise<Scanned[]> {
	const limit = Math.min(Math.max(1, max), MAX_SCAN);
	const opt = {
		max: Math.min(limit, 500),
		all: limit > 500,
		pageToken: undefined,
		headers: [],
		body: false,
		maxBody: 0,
	};
	const { ids } = await listIds(account, query, opt);
	const format: Record<string, string | string[]> = headers.length
		? { format: 'metadata', metadataHeaders: headers }
		: { format: 'minimal' };
	return mapLimit(ids.slice(0, limit), 8, (id) =>
		gmailRequest<Scanned>(account, `/messages/${id}`, { query: format }),
	);
}
