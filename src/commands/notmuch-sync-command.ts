import { resolve } from 'node:path';
import { logActivity, resolveAccount } from '../config/index.ts';
import { allIds } from '../backup/index.ts';
import { listLabels } from '../organize/index.ts';
import {
	applyLabels,
	localChanges,
	Notmuch,
	pullMail,
	pushTags,
	SyncState,
	TagMap,
} from '../notmuch/index.ts';
import { flagText } from '../flags/index.ts';
import type { Account, Flags } from '../types/index.ts';

const USAGE =
	'Usage: unsent notmuch-sync <account> <maildir> [--query "<search>"] [--max N] [--dry-run]';

interface Sync {
	account: Account;
	maildir: string;
	state: SyncState;
	nm: Notmuch;
	map: TagMap;
}

async function open(
	accountName: string | undefined,
	dir: string,
	query: string,
): Promise<Sync> {
	const account = resolveAccount(accountName);
	const maildir = resolve(dir);
	const state = new SyncState(maildir, account.email, query);
	return {
		account,
		maildir,
		state,
		nm: new Notmuch(maildir),
		map: new TagMap(await listLabels(account)),
	};
}

// unsent notmuch-sync <account> <maildir> [--query "<search>"] [--max N] [--dry-run]
// Two-way sync with notmuch: mail comes down into a maildir, Gmail labels
// become notmuch tags, and tags changed in notmuch go back up as labels.
// Local changes are sent first, so a tag you changed wins over the old label.
export async function notmuchSyncCommand(
	[accountName, dir]: string[],
	flags: Flags,
) {
	if (!dir) throw new Error(USAGE);
	const query = flagText(flags.query) ?? '';
	const s = await open(accountName, dir, query);
	const pushes = localChanges(s.state, s.nm.tags(), s.map);
	const ids = await allIds(
		s.account,
		query,
		Number(flagText(flags.max) ?? 10_000) || 10_000,
	);
	const base = {
		account: s.account.email,
		maildir: s.maildir,
		pushed: pushes.length,
		downloaded: ids.filter((id) => !s.state.data.messages[id]).length,
	};
	if (flags['dry-run'] === true) return { dryRun: true, ...base };
	await pushTags(s.account, pushes);
	const labels = await pullMail(s.account, s.maildir, ids, s.state);
	s.nm.run(['new', '--quiet']);
	const retagged = applyLabels(s.nm, s.state, labels, s.map);
	s.state.save();
	logActivity(
		`NOTMUCH_SYNC ${base.account} dir=${s.maildir} pushed=${String(base.pushed)} downloaded=${String(base.downloaded)}`,
	);
	return { ...base, retagged };
}
