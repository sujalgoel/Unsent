import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Account } from '../types/index.ts';
import { configDir } from './config-dir.ts';

// Every linked account, sorted by address.
export function listAccounts(): Account[] {
	const dir = join(configDir, 'accounts');
	if (!existsSync(dir)) return [];
	return readdirSync(dir)
		.filter((f) => f.endsWith('.json'))
		.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as Account)
		.sort((a, b) => a.email.localeCompare(b.email));
}
