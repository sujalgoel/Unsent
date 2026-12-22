import { resolveAccount, logActivity } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { loadDraft } from '../drafts/index.ts';
import type { Flags } from '../types/index.ts';

// unsent delete-draft <account> <draftId> [--dry-run]
// Deletes one draft for good (Gmail doesn't move drafts to Trash). The log
// keeps who it was to and its subject.
export async function deleteDraftCommand(
	[accountName, draftId]: string[],
	flags: Flags = {},
) {
	if (!draftId)
		throw new Error('Usage: unsent delete-draft <account> <draftId>');
	const account = resolveAccount(accountName);
	const old = await loadDraft(account, draftId);
	const view = { account: account.email, to: old.to, subject: old.subject };
	if (flags['dry-run'] === true)
		return { dryRun: true, wouldDelete: draftId, ...view };
	await gmailRequest(account, `/drafts/${draftId}`, { method: 'DELETE' });
	logActivity(
		`DRAFT_DELETE ${account.email} id=${draftId} to=${old.to} thread=${old.threadId} subject=${JSON.stringify(old.subject)}`,
	);
	return { deleted: draftId, ...view };
}
