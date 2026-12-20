import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { findLabel, listLabels } from '../organize/index.ts';

// gmail label-delete <account> "<name or id>"
// Removes the label; the messages it was on stay where they are.
export async function labelDeleteCommand([accountName, wanted]: string[]) {
	if (!wanted)
		throw new Error('Usage: gmail label-delete <account> "<name>"');
	const account = resolveAccount(accountName);
	const label = findLabel(await listLabels(account), wanted);
	if (label.type === 'system')
		throw new Error(
			`"${label.name}" is a Gmail system label and can't be deleted.`,
		);
	await gmailRequest(account, `/labels/${label.id}`, { method: 'DELETE' });
	logActivity(
		`LABEL_DELETE ${account.email} id=${label.id} name=${JSON.stringify(label.name)}`,
	);
	return {
		account: account.email,
		deleted: { id: label.id, name: label.name },
	};
}
