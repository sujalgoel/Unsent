import { ApiError, gmailRequest } from '../api/index.ts';
import { listIds, readSummary } from '../search/index.ts';
import type { Account, MessageSummary } from '../types/index.ts';

interface HistoryPage {
	history?: { messagesAdded?: { message: { id: string } }[] }[];
	historyId?: string;
	nextPageToken?: string;
}

const SUMMARY = {
	max: 50,
	all: false,
	pageToken: undefined,
	headers: [],
	body: false,
	maxBody: 0,
};

// Watches one account. Each check is one cheap history call; only when new
// mail arrived does it run the search (limited to mail since the watch began)
// and return the matches it hasn't returned before.
export class AccountWatcher {
	private historyId = '';
	private readonly seen = new Set<string>();
	private readonly since = Math.floor(Date.now() / 1000) - 60;

	private readonly account: Account;
	private readonly query: string;

	constructor(account: Account, query: string) {
		this.account = account;
		this.query = query;
	}

	async start(): Promise<void> {
		const p = await gmailRequest<{ historyId: string }>(
			this.account,
			'/profile',
		);
		this.historyId = p.historyId;
		const { ids } = await listIds(this.account, this.scoped(), SUMMARY);
		for (const id of ids) this.seen.add(id); // already there: not news
	}

	private scoped(): string {
		const after = `after:${String(this.since)}`;
		return this.query ? `(${this.query}) ${after}` : after;
	}

	// True if anything was added since the last check.
	private async changed(): Promise<boolean> {
		try {
			const h = await gmailRequest<HistoryPage>(
				this.account,
				'/history',
				{
					query: {
						startHistoryId: this.historyId,
						historyTypes: 'messageAdded',
						maxResults: '100',
					},
				},
			);
			if (h.historyId) this.historyId = h.historyId;
			return Boolean(h.history?.some((x) => x.messagesAdded?.length));
		} catch (e) {
			if (!(e instanceof ApiError) || e.status !== 404) throw e;
			await this.start(); // the history id expired: start over from now
			return true;
		}
	}

	async check(): Promise<MessageSummary[]> {
		if (!(await this.changed())) return [];
		const { ids } = await listIds(this.account, this.scoped(), SUMMARY);
		const fresh = ids.filter((id) => !this.seen.has(id));
		for (const id of fresh) this.seen.add(id);
		return Promise.all(
			fresh.map((id) => readSummary(this.account, id, SUMMARY)),
		);
	}
}
