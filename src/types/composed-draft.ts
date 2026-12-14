// A draft ready to send to the Gmail API, plus the values shown to the user.
export interface ComposedDraft {
	message: { raw: string; threadId?: string };
	to: string;
	subject: string;
	threadId: string | undefined;
	files: string[]; // attached file names
}
