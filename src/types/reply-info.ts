// What a reply needs from the message it answers.
export interface ReplyInfo {
	threadId: string;
	messageId: string; // Gmail's id of the message being answered
	to: string; // Reply-To, or From
	allOthers: string[]; // everyone else on the original (To + Cc), for reply-all
	subject: string;
	inReplyTo: string;
	references: string;
	from: string; // original sender, for quoting
	date: string; // original Date header, for quoting
}
