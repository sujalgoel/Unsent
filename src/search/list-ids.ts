import { gmailRequest } from '../api/index.ts';
import type { Account, SearchOptions } from '../types/index.ts';

const MAX_ALL = 2000; // --all stops here per account, however many pages remain
const PAGE = 500; // the most Gmail returns in one list call

interface ListPage {
	messages?: { id: string }[];
	nextPageToken?: string;
}

// Message ids matching a query: one page, or every page up to MAX_ALL with --all.
export async function listIds(
	account: Account,
	q: string,
	opt: SearchOptions,
): Promise<{ ids: string[]; nextPageToken: string | undefined }> {
	const ids: string[] = [];
	let token = opt.pageToken;
	const perPage = opt.all ? PAGE : opt.max;
	for (let pages = 0; pages < MAX_ALL / PAGE + 1; pages++) {
		const page = await gmailRequest<ListPage>(account, '/messages', {
			query: {
				q,
				maxResults: String(perPage),
				...(token ? { pageToken: token } : {}),
			},
		});
		ids.push(...(page.messages ?? []).map((m) => m.id));
		token = page.nextPageToken;
		if (!opt.all || !token || ids.length >= MAX_ALL) break;
	}
	return {
		ids: ids.slice(0, opt.all ? MAX_ALL : opt.max),
		nextPageToken: token,
	};
}
