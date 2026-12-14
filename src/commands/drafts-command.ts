import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { headerValue, extractContent } from '../mail/index.ts';
import type { Account, Flags, GmailMessage } from '../types/index.ts';
import { limitFromFlag } from './limit-from-flag.ts';

const MAX_DRAFTS = 50;

async function readDraft(account: Account, id: string) {
	const draft = await gmailRequest<{ message: GmailMessage }>(
		account,
		`/drafts/${id}`,
		{ query: { format: 'full' } },
	);
	const m = draft.message;
	const content = extractContent(m.payload);
	return {
		draftId: id,
		threadId: m.threadId,
		to: headerValue(m, 'To'),
		subject: headerValue(m, 'Subject'),
		body: content.body.slice(0, 500),
		attachments: content.attachments.map((a) => a.filename),
	};
}

// gmail drafts <account> [--max n]: the newest drafts first.
export async function draftsCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const max = limitFromFlag(flags.max, 15, MAX_DRAFTS);
	const list = await gmailRequest<{ drafts?: { id: string }[] }>(
		account,
		'/drafts',
		{ query: { maxResults: String(max) } },
	);
	return Promise.all(
		(list.drafts ?? []).map((d) => readDraft(account, d.id)),
	);
}
