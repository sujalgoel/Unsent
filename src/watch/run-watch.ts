import type { Account, MessageSummary, WatchOptions } from '../types/index.ts';
import { AccountWatcher } from './account-watcher.ts';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Check every account each interval until a match (or, streaming, until the
// timeout). The number of rounds is fixed by timeout / interval.
export async function runWatch(
	accounts: readonly Account[],
	opt: WatchOptions,
	onMatch: (m: MessageSummary) => void,
): Promise<MessageSummary[]> {
	const watchers = accounts.map((a) => new AccountWatcher(a, opt.query));
	await Promise.all(watchers.map((w) => w.start()));
	const rounds = Math.max(1, Math.ceil(opt.timeoutMs / opt.intervalMs));
	const found: MessageSummary[] = [];
	for (let i = 0; i < rounds; i++) {
		await sleep(opt.intervalMs);
		const fresh = (
			await Promise.all(watchers.map((w) => w.check()))
		).flat();
		for (const m of fresh) onMatch(m);
		found.push(...fresh);
		if (found.length && !opt.stream) return found;
	}
	if (!opt.stream)
		throw new Error(
			`Timed out after ${String(Math.round(opt.timeoutMs / 1000))}s with no new mail matching the search.`,
		);
	return found;
}
