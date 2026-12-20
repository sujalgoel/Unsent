import { ApiError, gmailRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';

interface HistoryRecord {
	messagesAdded?: { message: { id: string } }[];
	messagesDeleted?: { message: { id: string } }[];
	labelsAdded?: { message: { id: string } }[];
	labelsRemoved?: { message: { id: string } }[];
}
interface HistoryPage {
	history?: HistoryRecord[];
	historyId?: string;
	nextPageToken?: string;
}

export interface Changes {
	added: Set<string>;
	deleted: Set<string>;
	relabeled: Set<string>;
	historyId: string;
}

const MAX_PAGES = 200; // a fixed ceiling on history pages per run

// One page of history, or undefined when Gmail no longer keeps history that old.
function page(
	account: Account,
	since: string,
	token: string | undefined,
): Promise<HistoryPage | undefined> {
	return gmailRequest<HistoryPage>(account, '/history', {
		query: {
			startHistoryId: since,
			maxResults: '500',
			...(token ? { pageToken: token } : {}),
		},
	}).catch((e: unknown) => {
		if (e instanceof ApiError && e.status === 404) return undefined;
		throw e;
	});
}

function collect(c: Changes, h: HistoryRecord): void {
	for (const x of h.messagesAdded ?? []) c.added.add(x.message.id);
	for (const x of h.messagesDeleted ?? []) c.deleted.add(x.message.id);
	for (const x of [...(h.labelsAdded ?? []), ...(h.labelsRemoved ?? [])])
		c.relabeled.add(x.message.id);
}

// What changed in the mailbox since a history id. Undefined when that history
// is gone (then a full pass is needed).
export async function historyChanges(
	account: Account,
	since: string,
): Promise<Changes | undefined> {
	const c: Changes = {
		added: new Set(),
		deleted: new Set(),
		relabeled: new Set(),
		historyId: since,
	};
	let token: string | undefined;
	for (let p = 0; p < MAX_PAGES; p++) {
		const got = await page(account, since, token);
		if (!got) return undefined;
		for (const h of got.history ?? []) collect(c, h);
		if (got.historyId) c.historyId = got.historyId;
		token = got.nextPageToken;
		if (!token) break;
	}
	return c;
}
