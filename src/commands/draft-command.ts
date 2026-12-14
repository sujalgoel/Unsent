import { resolveAccount, logActivity } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { composeDraft, draftsUrl } from '../drafts/index.ts';
import type { Flags } from '../types/index.ts';
import { draftInputFromFlags } from './draft-input-from-flags.ts';

interface CreatedDraft {
	id: string;
	message?: { threadId?: string };
}

// gmail draft <account> [--to ..] [--reply <messageId>] --body-file f.txt
// Creates a draft. It never sends.
export async function draftCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const d = await composeDraft(account, draftInputFromFlags(flags));
	const created = await gmailRequest<CreatedDraft>(account, '/drafts', {
		method: 'POST',
		body: { message: d.message },
	});
	logActivity(
		`DRAFT_CREATE ${account.email} id=${created.id} to=${d.to} thread=${d.threadId ?? 'new'} subject=${JSON.stringify(d.subject)} files=${JSON.stringify(d.files)}`,
	);
	return {
		draftId: created.id,
		account: account.email,
		to: d.to,
		subject: d.subject,
		attachments: d.files,
		threadId: d.threadId ?? created.message?.threadId,
		inThread: Boolean(d.threadId),
		open: draftsUrl(account),
	};
}
