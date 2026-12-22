import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { findLabel, listLabels } from '../organize/index.ts';
import type { Account, Flags, GmailLabel } from '../types/index.ts';

async function rename(account: Account, old: GmailLabel, to: string) {
	const label = await gmailRequest<GmailLabel>(account, `/labels/${old.id}`, {
		method: 'PATCH',
		body: { name: to },
	});
	logActivity(
		`LABEL_RENAME ${account.email} id=${old.id} ${JSON.stringify(old.name)} -> ${JSON.stringify(to)}`,
	);
	return label;
}

// unsent label-rename <account> "<old name or id>" "<new name>" [--dry-run]
export async function labelRenameCommand(
	[accountName, from, to]: string[],
	flags: Flags = {},
) {
	if (!from || !to)
		throw new Error('Usage: unsent label-rename <account> "<old>" "<new>"');
	const account = resolveAccount(accountName);
	const old = findLabel(await listLabels(account), from);
	if (old.type === 'system')
		throw new Error(
			`"${old.name}" is a Gmail system label and can't be renamed.`,
		);
	if (flags['dry-run'] === true)
		return {
			dryRun: true,
			account: account.email,
			id: old.id,
			from: old.name,
			to,
		};
	const label = await rename(account, old, to);
	return {
		account: account.email,
		id: label.id,
		from: old.name,
		to: label.name,
	};
}
