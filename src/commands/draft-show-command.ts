import { resolveAccount } from '../config/index.ts';
import { loadDraft } from '../drafts/index.ts';
import { threadUrl } from '../mail/index.ts';

// unsent draft-show <account> <draftId>: one draft in full.
export async function draftShowCommand([accountName, draftId]: string[]) {
	if (!draftId)
		throw new Error('Usage: unsent draft-show <account> <draftId>');
	const account = resolveAccount(accountName);
	const d = await loadDraft(account, draftId);
	return {
		draftId,
		account: account.email,
		messageId: d.messageId,
		threadId: d.threadId,
		link: threadUrl(account.email, d.threadId),
		to: d.to,
		cc: d.cc || undefined,
		bcc: d.bcc || undefined,
		subject: d.subject,
		inReplyTo: d.inReplyTo || undefined,
		body: d.body,
		attachments: d.attachments,
	};
}
