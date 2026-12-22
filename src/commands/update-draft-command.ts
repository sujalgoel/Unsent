import { resolveAccount, logActivity } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { draftsUrl, editDraft } from '../drafts/index.ts';
import type { Account, ComposedDraft, Flags } from '../types/index.ts';
import { draftInputFromFlags } from './draft-input-from-flags.ts';

async function save(
	account: Account,
	draftId: string,
	d: ComposedDraft,
): Promise<string> {
	const updated = await gmailRequest<{ id: string }>(
		account,
		`/drafts/${draftId}`,
		{
			method: 'PUT',
			body: { id: draftId, message: d.message },
		},
	);
	logActivity(
		`DRAFT_UPDATE ${account.email} id=${updated.id} to=${d.to} thread=${d.threadId ?? 'new'} subject=${JSON.stringify(d.subject)} files=${JSON.stringify(d.files)}`,
	);
	return updated.id;
}

// unsent update-draft <account> <draftId> [--to ..] [--subject ..] [--body-file ..]
//   [--attach file]... [--remove-attach name]... [--dry-run]
// Edits the draft in place: whatever isn't passed stays as it is. Never sends.
export async function updateDraftCommand(
	[accountName, draftId]: string[],
	flags: Flags,
) {
	if (!draftId)
		throw new Error('Usage: unsent update-draft <account> <draftId> ...');
	const account = resolveAccount(accountName);
	const d = await editDraft(account, draftId, draftInputFromFlags(flags));
	const view = {
		account: account.email,
		to: d.to,
		subject: d.subject,
		attachments: d.files,
	};
	if (flags['dry-run'] === true)
		return { dryRun: true, saved: false, draftId, ...view };
	const id = await save(account, draftId, d);
	return { draftId: id, ...view, open: draftsUrl(account) };
}
