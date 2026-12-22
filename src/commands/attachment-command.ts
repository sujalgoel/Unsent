import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';

const USAGE =
	'Usage: unsent attachment <account> <messageId> <attachmentId> <filename> <dir>';

// unsent attachment <account> <messageId> <attachmentId> <filename> <dir>
export async function attachmentCommand(
	args: string[],
): Promise<{ saved: string; bytes: number }> {
	const [accountName, messageId, attachmentId, filename, dir] = args;
	if (!messageId || !attachmentId || !filename || !dir)
		throw new Error(USAGE);
	const account = resolveAccount(accountName);
	const data = await gmailRequest<{ data: string }>(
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
