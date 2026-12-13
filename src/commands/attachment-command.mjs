import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { resolveAccount } from '../config/index.mjs';
import { gmailRequest } from '../api/index.mjs';

// gmail attachment <account> <messageId> <attachmentId> <filename> <dir>
export async function attachmentCommand(args) {
	const [accountName, messageId, attachmentId, filename, dir] = args;
	if (!dir)
		throw new Error(
			'Usage: gmail attachment <account> <messageId> <attachmentId> <filename> <dir>',
		);
	const account = resolveAccount(accountName);
	const data = await gmailRequest(
		account,
		`/messages/${messageId}/attachments/${attachmentId}`,
	);
	const folder = resolve(dir);
	mkdirSync(folder, { recursive: true });
	const path = join(folder, basename(filename));
	const bytes = Buffer.from(data.data, 'base64url');
	writeFileSync(path, bytes);
	return { saved: path, bytes: bytes.length };
}
