import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { configDir } from './config-dir.mjs';

// Store one account's refresh token, readable only by this user.
export function saveAccount(email, refreshToken) {
	const dir = join(configDir, 'accounts');
	mkdirSync(dir, { recursive: true, mode: 0o700 });
	writeFileSync(
		join(dir, `${email}.json`),
		JSON.stringify({ email, refresh_token: refreshToken }, null, 1),
		{ mode: 0o600 },
	);
}
