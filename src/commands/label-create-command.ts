import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { listLabels } from '../organize/index.ts';
import type { Flags, GmailLabel } from '../types/index.ts';

// unsent label-create <account> "<name>" [--dry-run]   ("Parent/Child" nests it)
export async function labelCreateCommand(
	[accountName, name]: string[],
	flags: Flags = {},
) {
	if (!name) throw new Error('Usage: unsent label-create <account> "<name>"');
	const account = resolveAccount(accountName);
	const taken = (await listLabels(account)).find(
		(l) => l.name.toLowerCase() === name.toLowerCase() || l.id === name,
	);
	if (taken)
		throw new Error(`A label called "${taken.name}" already exists.`);
	if (flags['dry-run'] === true)
		return { dryRun: true, account: account.email, wouldCreate: name };
	const label = await gmailRequest<GmailLabel>(account, '/labels', {
		method: 'POST',
		body: {
			name,
			labelListVisibility: 'labelShow',
			messageListVisibility: 'show',
		},
	});
	logActivity(
		`LABEL_CREATE ${account.email} id=${label.id} name=${JSON.stringify(name)}`,
	);
	return {
		account: account.email,
		created: { id: label.id, name: label.name },
	};
}
