import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Account } from '../types/index.ts';
import { configDir } from './config-dir.ts';

// Store one account (its refresh token, or where to find it), readable only by
// this user.
export function saveAccount(account: Account): void {
	const dir = join(configDir, 'accounts');
	mkdirSync(dir, { recursive: true, mode: 0o700 });
	writeFileSync(
		join(dir, `${account.email}.json`),
		JSON.stringify(account, null, 1),
		{ mode: 0o600 },
	);
}
