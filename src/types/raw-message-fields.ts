// The headers and body of a plain-text email to encode for the Gmail API.
export interface RawMessageFields {
	from: string;
	to: string;
	cc?: string | undefined;
	bcc?: string | undefined;
	subject?: string | undefined;
	body?: string | undefined;
	inReplyTo?: string | undefined;
	references?: string | undefined;
}
