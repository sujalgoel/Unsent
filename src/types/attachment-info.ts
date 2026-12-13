// What a reader needs to download one attachment later.
export interface AttachmentInfo {
	filename: string;
	mimeType: string | undefined;
	size: number | undefined;
	attachmentId: string;
}
