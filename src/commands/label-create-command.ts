import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import type { Flags, GmailLabel } from '../types/index.ts';

// gmail label-create <account> "<name>" [--dry-run]   ("Parent/Child" nests it)
export async function labelCreateCommand(
	[accountName, name]: string[],
	flags: Flags = {},
) {
	if (!name) throw new Error('Usage: gmail label-create <account> "<name>"');
	const account = resolveAccount(accountName);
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
