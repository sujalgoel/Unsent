import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { findLabel, listLabels } from '../organize/index.ts';
import type { Flags } from '../types/index.ts';

// unsent label-delete <account> "<name or id>" [--dry-run]
// Removes the label; the messages it was on stay where they are.
export async function labelDeleteCommand(
	[accountName, wanted]: string[],
	flags: Flags = {},
) {
	if (!wanted)
		throw new Error('Usage: unsent label-delete <account> "<name>"');
	const account = resolveAccount(accountName);
	const label = findLabel(await listLabels(account), wanted);
	if (label.type === 'system')
		throw new Error(
			`"${label.name}" is a Gmail system label and can't be deleted.`,
		);
	const view = { account: account.email, id: label.id, name: label.name };
	if (flags['dry-run'] === true) return { dryRun: true, wouldDelete: view };
	await gmailRequest(account, `/labels/${label.id}`, { method: 'DELETE' });
	logActivity(
		`LABEL_DELETE ${account.email} id=${label.id} name=${JSON.stringify(label.name)}`,
	);
	return {
		account: account.email,
		deleted: { id: label.id, name: label.name },
	};
}
