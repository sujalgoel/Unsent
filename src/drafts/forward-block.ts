import { gmailRequest } from '../api/index.ts';
import { extractContent, headerValue } from '../mail/index.ts';
import type { Account, AttachmentFile, GmailMessage } from '../types/index.ts';
import { downloadAttachments } from './download-attachments.ts';

const esc = (s: string): string =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RULE = '---------- Forwarded message ---------';

// The From/Date/Subject/To(/Cc) lines Gmail puts above a forwarded message.
function headLines(m: GmailMessage): string[] {
	const h = (n: string) => headerValue(m, n);
	const head = [
		`From: ${h('From')}`,
		`Date: ${h('Date')}`,
		`Subject: ${h('Subject')}`,
		`To: ${h('To')}`,
	];
	if (h('Cc')) head.push(`Cc: ${h('Cc')}`);
	return head;
}

// The "Forwarded message" block Gmail writes, plus the original's attachments.
export async function forwardBlock(
	account: Account,
	messageId: string,
): Promise<{
	subject: string;
	text: string;
	html: string;
	files: AttachmentFile[];
}> {
	const m = await gmailRequest<GmailMessage>(
		account,
		`/messages/${messageId}`,
		{
			query: { format: 'full' },
		},
	);
	const { body, attachments } = extractContent(m.payload);
	const head = headLines(m);
	const subject = headerValue(m, 'Subject');
	return {
		subject: /^fwd?:/i.test(subject) ? subject : `Fwd: ${subject}`,
		text: `\n\n${RULE}\n${head.join('\n')}\n\n${body}\n`,
		html: `<div class="gmail_quote">${RULE}<br>${head.map(esc).join('<br>')}<br><br>${esc(body).replace(/\n/g, '<br>')}</div>`,
		files: await downloadAttachments(account, m.id, attachments),
	};
}
