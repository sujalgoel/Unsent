// The fields a draft can be built from. Replies fill to/subject themselves.
export interface DraftInput {
	to?: string | undefined;
	cc?: string | undefined;
	bcc?: string | undefined;
	subject?: string | undefined;
	body: string;
	replyToMessageId?: string | undefined;
}
