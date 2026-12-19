// A draft ready to save through the Gmail API, plus the values shown to the user.
export interface ComposedDraft {
	message: { raw: string; threadId?: string };
	to: string; // '' when the draft has no recipient yet
	cc?: string | undefined;
	from?: string | undefined; // the send-as address used
	subject: string;
	threadId: string | undefined;
	files: string[]; // attached file names
}
