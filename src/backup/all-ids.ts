import { gmailRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';

const PAGE = 500;
const MAX_PAGES = 400; // a fixed ceiling: 200,000 messages

// Every message id matching a query ('' = the whole mailbox, spam and trash
// left out), up to `max`.
export async function allIds(
	account: Account,
	q: string,
	max: number,
): Promise<string[]> {
	const ids: string[] = [];
	let token: string | undefined;
	for (let p = 0; p < MAX_PAGES && ids.length < max; p++) {
		const page = await gmailRequest<{
			messages?: { id: string }[];
			nextPageToken?: string;
		}>(account, '/messages', {
			query: {
				maxResults: String(PAGE),
				...(q ? { q } : {}),
				...(token ? { pageToken: token } : {}),
			},
		});
		ids.push(...(page.messages ?? []).map((m) => m.id));
		token = page.nextPageToken;
		if (!token) break;
	}
	return ids.slice(0, max);
}
