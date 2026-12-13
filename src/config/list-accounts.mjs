import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { configDir } from './config-dir.mjs';

// Every linked account: [{ email, refresh_token }], sorted by address.
export function listAccounts() {
	const dir = join(configDir, 'accounts');
	if (!existsSync(dir)) return [];
	return readdirSync(dir)
		.filter((f) => f.endsWith('.json'))
		.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))
		.sort((a, b) => a.email.localeCompare(b.email));
}
