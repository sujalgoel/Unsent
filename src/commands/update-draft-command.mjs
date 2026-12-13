import { resolveAccount, logActivity } from '../config/index.mjs';
import { gmailRequest } from '../api/index.mjs';
import { composeDraft, draftsUrl } from '../drafts/index.mjs';
import { draftArgs } from './draft-args.mjs';

// gmail update-draft <account> <draftId> [same flags as draft]. Never sends.
export async function updateDraftCommand([accountName, draftId], flags) {
	if (!draftId)
		throw new Error('Usage: gmail update-draft <account> <draftId> ...');
	const account = resolveAccount(accountName);
	const d = await composeDraft(account, draftArgs(flags));
	const updated = await gmailRequest(account, `/drafts/${draftId}`, {
		method: 'PUT',
		body: { id: draftId, message: d.message },
	});
	logActivity(
		`DRAFT_UPDATE ${account.email} id=${updated.id} to=${d.to} thread=${d.threadId ?? 'new'} subject=${JSON.stringify(d.subject)}`,
	);
	return {
		draftId: updated.id,
		account: account.email,
		to: d.to,
		subject: d.subject,
		open: draftsUrl(account),
	};
}
