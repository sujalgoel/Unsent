import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Account } from '../types/index.ts';
import { configDir } from './config-dir.ts';

// Store one account's refresh token, readable only by this user.
export function saveAccount(email: string, refreshToken: string): void {
	const dir = join(configDir, 'accounts');
	mkdirSync(dir, { recursive: true, mode: 0o700 });
	const account: Account = { email, refresh_token: refreshToken };
	writeFileSync(
		join(dir, `${email}.json`),
		JSON.stringify(account, null, 1),
		{ mode: 0o600 },
	);
}
