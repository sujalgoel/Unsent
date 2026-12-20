import { createHash } from 'node:crypto';
import {
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { configDir } from './config-dir.ts';

const dir = () => join(configDir, 'cache');
const MAX_FILES = 500; // old entries beyond this are dropped

const fileFor = (key: string) =>
	join(
		dir(),
		`${createHash('sha256').update(key).digest('hex').slice(0, 32)}.json`,
	);

// A small on-disk cache for repeat searches: a result is reused while it is
// younger than the given age. Mail can change in that time, so it is opt-in.
export const resultCache = {
	get(key: string, maxAgeMs: number): unknown {
		const f = fileFor(key);
		if (!existsSync(f) || Date.now() - statSync(f).mtimeMs > maxAgeMs)
			return undefined;
		return JSON.parse(readFileSync(f, 'utf8')) as unknown;
	},
	set(key: string, value: unknown): void {
		mkdirSync(dir(), { recursive: true, mode: 0o700 });
		writeFileSync(fileFor(key), JSON.stringify(value), { mode: 0o600 });
		const files = readdirSync(dir()).map((n) => join(dir(), n));
		if (files.length > MAX_FILES)
			files
				.sort((a, b) => statSync(a).mtimeMs - statSync(b).mtimeMs)
				.slice(0, files.length - MAX_FILES)
				.forEach((f) => {
					rmSync(f, { force: true });
				});
	},
	clear(): number {
		const n = existsSync(dir()) ? readdirSync(dir()).length : 0;
		rmSync(dir(), { recursive: true, force: true });
		return n;
	},
};
