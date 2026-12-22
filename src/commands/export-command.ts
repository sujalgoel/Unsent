import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { resolveAccount } from '../config/index.ts';
import { allIds, fetchRaw, mbox, type RawMessage } from '../backup/index.ts';
import { flagText } from '../flags/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Flags } from '../types/index.ts';

const USAGE =
	'Usage: unsent export <account> --query "<search>" (--mbox out.mbox | --eml folder) [--max 1000]';

// Where and how to write: one mbox file (never overwritten) or a folder of .eml.
interface Target {
	path: string;
	write: (m: RawMessage) => void;
	format: string;
}

function emlTarget(folder: string): Target {
	const path = resolve(folder);
	mkdirSync(path, { recursive: true });
	return {
		path,
		format: 'eml',
		write: (m) => {
			writeFileSync(join(path, `${m.id}.eml`), m.eml);
		},
	};
}

function target(flags: Flags): Target {
	const file = flagText(flags.mbox);
	const folder = flagText(flags.eml);
	if (!file === !folder) throw new Error(USAGE);
	if (folder) return emlTarget(folder);
	const path = resolve(file ?? '');
	if (existsSync(path))
		throw new Error(`${path} already exists; pick a new file name.`);
	writeFileSync(path, '');
	return {
		path,
		format: 'mbox',
		write: (m) => {
			appendFileSync(path, mbox.entry(m.eml, Number(m.internalDate)));
		},
	};
}

// unsent export <account> --query "<search>" --mbox out.mbox | --eml folder [--max N]
// Matching mail as one mbox file (Apple Mail, Thunderbird, mutt open it) or
// one .eml file per message.
export async function exportCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const out = target(flags);
	const ids = await allIds(
		account,
		flagText(flags.query) ?? '',
		Number(flagText(flags.max) ?? 1000) || 1000,
	);
	for (let i = 0; i < ids.length; i += 50) {
		const batch = await mapLimit(ids.slice(i, i + 50), 8, (id) =>
			fetchRaw(account, id),
		);
		for (const m of batch) out.write(m);
	}
	return {
		account: account.email,
		format: out.format,
		path: out.path,
		messages: ids.length,
	};
}
