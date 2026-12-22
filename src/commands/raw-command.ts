import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { flagText } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';

// unsent raw <account> <messageId> [--out file.eml]
// The message exactly as Gmail stores it (RFC 822), saved to a file or printed.
export async function rawCommand([accountName, id]: string[], flags: Flags) {
	if (!id)
		throw new Error(
			'Usage: unsent raw <account> <messageId> [--out file.eml]',
		);
	const account = resolveAccount(accountName);
	const { raw } = await gmailRequest<{ raw: string }>(
		account,
		`/messages/${id}`,
		{
			query: { format: 'raw' },
		},
	);
	const eml = Buffer.from(raw, 'base64url');
	const out = flagText(flags.out);
	if (!out) return { account: account.email, id, eml: eml.toString('utf8') };
	writeFileSync(resolve(out), eml);
	return {
		account: account.email,
		id,
		saved: resolve(out),
		bytes: eml.length,
	};
}
