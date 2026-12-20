import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { findLabel, listLabels } from '../organize/index.ts';
import type { GmailLabel } from '../types/index.ts';

// gmail label-rename <account> "<old name or id>" "<new name>"
export async function labelRenameCommand([accountName, from, to]: string[]) {
	if (!from || !to)
		throw new Error('Usage: gmail label-rename <account> "<old>" "<new>"');
	const account = resolveAccount(accountName);
	const old = findLabel(await listLabels(account), from);
	if (old.type === 'system')
		throw new Error(
			`"${old.name}" is a Gmail system label and can't be renamed.`,
		);
	const label = await gmailRequest<GmailLabel>(account, `/labels/${old.id}`, {
		method: 'PATCH',
		body: { name: to },
	});
	logActivity(
		`LABEL_RENAME ${account.email} id=${old.id} ${JSON.stringify(old.name)} -> ${JSON.stringify(to)}`,
	);
	return {
		account: account.email,
		id: label.id,
		from: old.name,
		to: label.name,
	};
}
