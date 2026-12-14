import { resolveAccount, logActivity } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { draftsUrl, editDraft } from '../drafts/index.ts';
import type { Flags } from '../types/index.ts';
import { draftInputFromFlags } from './draft-input-from-flags.ts';

// gmail update-draft <account> <draftId> [--to ..] [--subject ..] [--body-file ..]
//   [--attach file]... [--remove-attach name]...
// Edits the draft in place: whatever isn't passed stays as it is. Never sends.
export async function updateDraftCommand(
	[accountName, draftId]: string[],
	flags: Flags,
) {
	if (!draftId)
		throw new Error('Usage: gmail update-draft <account> <draftId> ...');
	const account = resolveAccount(accountName);
	const d = await editDraft(account, draftId, draftInputFromFlags(flags));
	const updated = await gmailRequest<{ id: string }>(
		account,
		`/drafts/${draftId}`,
		{ method: 'PUT', body: { id: draftId, message: d.message } },
	);
	logActivity(
		`DRAFT_UPDATE ${account.email} id=${updated.id} to=${d.to} thread=${d.threadId ?? 'new'} subject=${JSON.stringify(d.subject)} files=${JSON.stringify(d.files)}`,
	);
	return {
		draftId: updated.id,
		account: account.email,
		to: d.to,
		subject: d.subject,
		attachments: d.files,
		open: draftsUrl(account),
	};
}
