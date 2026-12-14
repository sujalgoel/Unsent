import { resolveAccount, logActivity } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { loadDraft } from '../drafts/index.ts';

// gmail delete-draft <account> <draftId>
// Deletes one draft for good (Gmail doesn't move drafts to Trash). The log
// keeps who it was to and its subject.
export async function deleteDraftCommand([accountName, draftId]: string[]) {
	if (!draftId)
		throw new Error('Usage: gmail delete-draft <account> <draftId>');
	const account = resolveAccount(accountName);
	const old = await loadDraft(account, draftId);
	await gmailRequest(account, `/drafts/${draftId}`, { method: 'DELETE' });
	logActivity(
		`DRAFT_DELETE ${account.email} id=${draftId} to=${old.to} thread=${old.threadId} subject=${JSON.stringify(old.subject)}`,
	);
	return {
		deleted: draftId,
		account: account.email,
		to: old.to,
		subject: old.subject,
	};
}
