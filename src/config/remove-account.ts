import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { configDir } from './config-dir.ts';

// Delete one account's saved login from this machine.
export function removeAccount(email: string): void {
	rmSync(join(configDir, 'accounts', `${email}.json`), { force: true });
}
