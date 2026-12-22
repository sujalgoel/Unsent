import { resolve } from 'node:path';
import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import {
	BackupStore,
	planBackup,
	runBackup,
	type BackupPlan,
} from '../backup/index.ts';
import { humanBytes } from '../analytics/index.ts';
import { flagText } from '../flags/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account, Flags } from '../types/index.ts';

const USAGE =
	'Usage: unsent backup <account> <folder> [--query "<search>"] [--max N] [--dry-run]';

// The size of what a plan would download, from up to 100 of its messages.
async function estimate(account: Account, plan: BackupPlan) {
	const sizes = await mapLimit(
		plan.fetch.slice(0, 100),
		8,
		async (id) =>
			(
				await gmailRequest<{ sizeEstimate: number }>(
					account,
					`/messages/${id}`,
					{ query: { format: 'minimal' } },
				)
			).sizeEstimate,
	);
	const avg = sizes.length
		? sizes.reduce((a, b) => a + b, 0) / sizes.length
		: 0;
	return humanBytes(Math.round(avg * plan.fetch.length));
}

const summary = (account: Account, store: BackupStore, plan: BackupPlan) => ({
	account: account.email,
	folder: store.dir,
	mode: plan.mode,
	alreadySaved: plan.have,
	toDownload: plan.fetch.length,
	relabeled: plan.relabel.length,
	deletedInGmail: plan.deleted.length,
});

// "  50/1200" on stderr as batches finish, for long backups only.
const progress = (total: number) => (n: number) => {
	if (total > 50) console.error(`  ${String(n)}/${String(total)}`);
};

// unsent backup <account> <folder> [--query "<search>"] [--max N] [--dry-run]
// Saves every message (or every match) as an .eml file with its labels. Run it
// again to add only what changed; a stopped run picks up where it left off.
export async function backupCommand(
	[accountName, dir]: string[],
	flags: Flags,
) {
	if (!dir) throw new Error(USAGE);
	const account = resolveAccount(accountName);
	const store = new BackupStore(
		resolve(dir),
		account.email,
		flagText(flags.query) ?? '',
	);
	const plan = await planBackup(
		account,
		store,
		Number(flagText(flags.max) ?? 200_000) || 200_000,
	);
	const base = summary(account, store, plan);
	if (flags['dry-run'] === true)
		return {
			dryRun: true,
			...base,
			estimatedSize: await estimate(account, plan),
		};
	const total = plan.fetch.length;
	await runBackup(account, store, plan, progress(total));
	logActivity(
		`BACKUP ${account.email} dir=${store.dir} mode=${plan.mode} new=${String(total)}`,
	);
	return { ...base, saved: Object.keys(store.index).length };
}
