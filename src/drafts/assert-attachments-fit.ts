const MAX_FILES = 50;
const MAX_TOTAL_BYTES = 25 * 1024 * 1024; // Gmail's limit for attachments on one email

// Throw unless this many files of this total size fit on one email.
export function assertAttachmentsFit(count: number, totalBytes: number): void {
	if (count > MAX_FILES)
		throw new Error(`Too many attachments (${count}, max ${MAX_FILES}).`);
	if (totalBytes > MAX_TOTAL_BYTES)
		throw new Error(
			`Attachments add up to ${(totalBytes / 1048576).toFixed(1)} MB; Gmail allows 25 MB per email.`,
		);
}
