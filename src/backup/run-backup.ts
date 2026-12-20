import { gmailRequest } from '../api/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account } from '../types/index.ts';
import type { BackupStore } from './backup-store.ts';
import { fetchRaw } from './fetch-raw.ts';
import type { BackupPlan } from './plan-backup.ts';

const BATCH = 50; // saved to disk after every batch

// New labels for messages already saved, and a mark on ones deleted in Gmail
// (their files are kept: it's a backup).
async function updateIndex(
	account: Account,
	store: BackupStore,
	plan: BackupPlan,
) {
	const fresh = await mapLimit(plan.relabel, 8, (id) =>
		gmailRequest<{ id: string; labelIds?: string[] }>(
			account,
			`/messages/${id}`,
			{ query: { format: 'minimal' } },
		),
	);
	for (const m of fresh) {
		const entry = store.index[m.id];
		if (entry) entry.labelIds = m.labelIds ?? [];
	}
	for (const id of plan.deleted) {
		const entry = store.index[id];
		if (entry) entry.deleted = true;
	}
}

// Carry out a backup plan, then remember where to continue from.
export async function runBackup(
	account: Account,
	store: BackupStore,
	plan: BackupPlan,
	onProgress: (done: number) => void,
) {
	for (let i = 0; i < plan.fetch.length; i += BATCH) {
		const batch = await mapLimit(plan.fetch.slice(i, i + BATCH), 8, (id) =>
			fetchRaw(account, id),
		);
		for (const m of batch) store.add(m);
		store.save();
		onProgress(Math.min(i + BATCH, plan.fetch.length));
	}
	await updateIndex(account, store, plan);
	store.state.historyId = plan.historyId;
	store.save();
}
