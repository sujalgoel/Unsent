import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { flagText } from '../flags/index.ts';
import { extractContent, messagesForId } from '../mail/index.ts';
import { globToRegExp } from '../util/index.ts';
import type { Account, Flags } from '../types/index.ts';

const MAX_FILES = 200;

// A path in `dir` that doesn't overwrite an earlier file of the same name.
function freePath(dir: string, name: string): string {
	const ext = extname(name),
		stem = basename(name, ext);
	let p = join(dir, name);
	for (let i = 2; existsSync(p) && i < 1000; i++)
		p = join(dir, `${stem} (${i})${ext}`);
	return p;
}

async function save(
	account: Account,
	msgId: string,
	attId: string,
	path: string,
) {
	const { data } = await gmailRequest<{ data: string }>(
		account,
		`/messages/${msgId}/attachments/${attId}`,
	);
	const bytes = Buffer.from(data, 'base64url');
	writeFileSync(path, bytes);
	return { saved: path, bytes: bytes.length };
}

// Every attachment of the message or thread whose name matches the pattern.
async function wantedFiles(
	account: Account,
	id: string,
	match: string | undefined,
) {
	const re = match ? globToRegExp(match) : null;
	return (await messagesForId(account, id)).flatMap((m) =>
		extractContent(m.payload)
			.attachments.filter((a) => !re || re.test(a.filename))
			.map((a) => ({ m, a })),
	);
}

// unsent attachments <account> <messageId|threadId> <dir> [--match "*.pdf"]
// Saves every attachment of a message (or of every message in a thread).
export async function attachmentsCommand(
	[accountName, id, dir]: string[],
	flags: Flags,
) {
	if (!id || !dir)
		throw new Error(
			'Usage: unsent attachments <account> <messageId|threadId> <dir> [--match "*.pdf"]',
		);
	const account = resolveAccount(accountName);
	const folder = resolve(dir);
	mkdirSync(folder, { recursive: true });
	const wanted = await wantedFiles(account, id, flagText(flags.match));
	if (wanted.length > MAX_FILES)
		throw new Error(
			`${wanted.length} files; narrow it with --match (max ${MAX_FILES}).`,
		);
	const saved = [];
	for (const { m, a } of wanted)
		saved.push(
			await save(
				account,
				m.id,
				a.attachmentId,
				freePath(folder, basename(a.filename)),
			),
		);
	return { account: account.email, id, folder, files: saved };
}
