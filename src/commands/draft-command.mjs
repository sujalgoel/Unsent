import { resolveAccount, logActivity } from '../config/index.mjs';
import { gmailRequest } from '../api/index.mjs';
import { composeDraft, draftsUrl } from '../drafts/index.mjs';
import { draftArgs } from './draft-args.mjs';

// gmail draft <account> [--to ..] [--reply <messageId>] --body-file f.txt
// Creates a draft. It never sends.
export async function draftCommand([accountName], flags) {
	const account = resolveAccount(accountName);
	const d = await composeDraft(account, draftArgs(flags));
	const created = await gmailRequest(account, '/drafts', {
		method: 'POST',
		body: { message: d.message },
	});
	logActivity(
		`DRAFT_CREATE ${account.email} id=${created.id} to=${d.to} thread=${d.threadId ?? 'new'} subject=${JSON.stringify(d.subject)}`,
	);
	return {
		draftId: created.id,
		account: account.email,
		to: d.to,
		subject: d.subject,
		threadId: d.threadId ?? created.message?.threadId,
		inThread: Boolean(d.threadId),
		open: draftsUrl(account),
	};
}
