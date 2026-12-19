import { homedir } from 'node:os';
import { join } from 'node:path';

// Logins and the OAuth client live here, per machine, never in the repo.
// GMAIL_CONFIG_DIR moves it (handy for tests or a second set of logins).
export const configDir: string =
	process.env['GMAIL_CONFIG_DIR'] || join(homedir(), '.config', 'gmail');
