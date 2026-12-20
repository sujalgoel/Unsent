import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { mbox } from './mbox.ts';

const MAX = 200_000; // a fixed ceiling on messages read from one source

// Raw messages from a backup folder (messages/*.eml), a folder of .eml files,
// or an mbox file.
export function readEmlSource(path: string): Buffer[] {
	if (!existsSync(path)) throw new Error(`No such file or folder: ${path}`);
	if (!statSync(path).isDirectory())
		return mbox.read(readFileSync(path, 'utf8'));
	const dir = existsSync(join(path, 'messages'))
		? join(path, 'messages')
		: path;
	return readdirSync(dir)
		.filter((f) => f.endsWith('.eml'))
		.sort()
		.slice(0, MAX)
		.map((f) => readFileSync(join(dir, f)));
}
