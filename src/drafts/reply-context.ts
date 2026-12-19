import { gmailRequest } from '../api/index.ts';
import { headerValue, splitAddresses } from '../mail/index.ts';
import type { Account, GmailMessage, ReplyInfo } from '../types/index.ts';

const HEADERS = [
	'From',
	'Reply-To',
	'To',
	'Cc',
	'Subject',
	'Message-ID',
	'References',
	'Date',
];

// Thread, recipients, subject and threading headers for a reply to one
// message, so the draft lands inside that conversation in Gmail.
export async function replyContext(
	account: Account,
	messageId: string,
): Promise<ReplyInfo> {
	const m = await gmailRequest<GmailMessage>(
		account,
		`/messages/${messageId}`,
		{
			query: { format: 'metadata', metadataHeaders: HEADERS },
		},
	);
	const h = (name: string) => headerValue(m, name);
	const subject = h('Subject');
	const id = h('Message-ID');
	return {
		threadId: m.threadId,
		messageId: m.id,
		to: h('Reply-To') || h('From'),
		allOthers: [...splitAddresses(h('To')), ...splitAddresses(h('Cc'))],
		subject: /^re:/i.test(subject) ? subject : `Re: ${subject}`,
		inReplyTo: id,
		references: [h('References'), id].filter(Boolean).join(' '),
		from: h('From'),
		date: h('Date'),
	};
}
