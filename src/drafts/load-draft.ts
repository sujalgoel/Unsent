import { gmailRequest } from '../api/index.ts';
import { extractContent, headerValue } from '../mail/index.ts';
import type { Account, ExistingDraft, GmailMessage } from '../types/index.ts';

// Read a saved draft: its headers, text, HTML and attachment list.
export async function loadDraft(
	account: Account,
	draftId: string,
): Promise<ExistingDraft> {
	const { message: m } = await gmailRequest<{ message: GmailMessage }>(
		account,
		`/drafts/${draftId}`,
		{ query: { format: 'full' } },
	);
	const content = extractContent(m.payload);
	return {
		messageId: m.id,
		threadId: m.threadId,
		to: headerValue(m, 'To'),
		cc: headerValue(m, 'Cc'),
		bcc: headerValue(m, 'Bcc'),
		subject: headerValue(m, 'Subject'),
		inReplyTo: headerValue(m, 'In-Reply-To'),
		references: headerValue(m, 'References'),
		...content,
	};
}
