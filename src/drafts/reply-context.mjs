import { gmailRequest } from '../api/index.mjs';
import { headerValue, metadataQuery } from '../mail/index.mjs';

const HEADERS = ['From', 'Reply-To', 'Subject', 'Message-ID', 'References'];

// Thread, recipient, subject and threading headers for a reply to one
// message, so the draft lands inside that conversation in Gmail.
export async function replyContext(account, messageId) {
	const message = await gmailRequest(
		account,
		`/messages/${messageId}?${metadataQuery(HEADERS)}`,
	);
	const subject = headerValue(message, 'Subject');
	const id = headerValue(message, 'Message-ID');
	return {
		threadId: message.threadId,
		to: headerValue(message, 'Reply-To') || headerValue(message, 'From'),
		subject: /^re:/i.test(subject) ? subject : `Re: ${subject}`,
		inReplyTo: id,
		references: [headerValue(message, 'References'), id]
			.filter(Boolean)
			.join(' '),
	};
}
