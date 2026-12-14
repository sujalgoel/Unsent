// A file read from disk, ready to attach to a draft.
export interface AttachmentFile {
	filename: string;
	mimeType: string;
	data: Buffer;
}
