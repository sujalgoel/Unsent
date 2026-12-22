import { homedir } from 'node:os';
import { join } from 'node:path';
import { envSetting } from './env-setting.ts';

// Logins and the OAuth client live here, per machine, never in the repo.
// UNSENT_CONFIG_DIR moves it (handy for tests or a second set of logins).
// The default keeps its old name so existing logins stay where they are.
export const configDir: string =
	envSetting('CONFIG_DIR') || join(homedir(), '.config', 'gmail');
