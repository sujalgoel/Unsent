import { resolveAccount } from '../config/index.mjs';
import { gmailRequest } from '../api/index.mjs';
import { headerValue, extractContent } from '../mail/index.mjs';

const MAX_DRAFTS = 50;

async function readDraft(account, id) {
	const draft = await gmailRequest(account, `/drafts/${id}`, {
		query: { format: 'full' },
	});
	const m = draft.message;
	return {
		draftId: id,
		threadId: m.threadId,
		to: headerValue(m, 'To'),
		subject: headerValue(m, 'Subject'),
		body: extractContent(m.payload).body.slice(0, 500),
	};
}

// gmail drafts <account> [--max n]: the newest drafts first.
export async function draftsCommand([accountName], flags) {
	const account = resolveAccount(accountName);
	const max = Math.min(Math.max(1, Number(flags.max) || 15), MAX_DRAFTS);
	const list = await gmailRequest(account, '/drafts', {
		query: { maxResults: String(max) },
	});
	return Promise.all(
		(list.drafts ?? []).map((d) => readDraft(account, d.id)),
	);
}
