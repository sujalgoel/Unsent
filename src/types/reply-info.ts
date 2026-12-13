// What a reply needs from the message it answers.
export interface ReplyInfo {
	threadId: string;
	to: string;
	subject: string;
	inReplyTo: string;
	references: string;
}
