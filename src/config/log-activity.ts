import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { configDir } from './config-dir.ts';

// One line per draft created or updated, so there is a record of every change.
export function logActivity(line: string): void {
	mkdirSync(configDir, { recursive: true, mode: 0o700 });
	appendFileSync(
		join(configDir, 'activity.log'),
		`[${new Date().toISOString()}] ${line}\n`,
		{ mode: 0o600 },
	);
}
