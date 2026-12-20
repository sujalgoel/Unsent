import { gmailRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';
import { allIds } from './all-ids.ts';
import type { BackupStore } from './backup-store.ts';
import { historyChanges, type Changes } from './history-changes.ts';

export interface BackupPlan {
	mode: 'full' | 'incremental';
	fetch: string[]; // not in the backup yet
	relabel: string[]; // in the backup, labels changed
	deleted: string[]; // in the backup, gone from Gmail
	historyId: string; // where the next run continues from
	have: number;
}

function incremental(store: BackupStore, c: Changes): BackupPlan {
	const known = (id: string) => Boolean(store.index[id]);
	const live = (id: string) => !c.deleted.has(id);
	return {
		mode: 'incremental',
		fetch: [...c.added].filter((id) => !store.has(id) && live(id)),
		relabel: [...c.relabeled].filter((id) => known(id) && live(id)),
		deleted: [...c.deleted].filter(known),
		historyId: c.historyId,
		have: Object.keys(store.index).length,
	};
}

// What a backup run has to do. A whole-mailbox backup that has run before
// only asks Gmail's history what changed; otherwise it lists the matching
// mail and skips what is already saved, so a stopped run resumes.
export async function planBackup(
	account: Account,
	store: BackupStore,
	max: number,
): Promise<BackupPlan> {
	const { historyId } = await gmailRequest<{ historyId: string }>(
		account,
		'/profile',
	);
	const q = store.state.query;
	const since = store.state.historyId;
	const changes =
		!q && since ? await historyChanges(account, since) : undefined;
	if (changes) return incremental(store, changes);
	const ids = await allIds(account, q, max);
	const fetch = ids.filter((id) => !store.has(id));
	return {
		mode: 'full',
		fetch,
		relabel: [],
		deleted: [],
		historyId,
		have: ids.length - fetch.length,
	};
}
