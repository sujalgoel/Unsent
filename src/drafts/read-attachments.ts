import { readFileSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import type { AttachmentFile } from '../types/index.ts';
import { assertAttachmentsFit } from './assert-attachments-fit.ts';
import { mimeTypeFor } from './mime-type-for.ts';

// Read the files to attach, checking they exist and fit in one email
// before any of them is loaded.
export function readAttachments(paths: readonly string[]): AttachmentFile[] {
	const sizes = paths.map((path) => {
		const stat = statSync(path, { throwIfNoEntry: false });
		if (!stat?.isFile()) throw new Error(`Attachment not found: ${path}`);
		return stat.size;
	});
	assertAttachmentsFit(
		paths.length,
		sizes.reduce((sum, size) => sum + size, 0),
	);
	return paths.map((path) => ({
		filename: basename(path),
		mimeType: mimeTypeFor(path),
		data: readFileSync(path),
	}));
}
