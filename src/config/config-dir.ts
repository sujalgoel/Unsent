import { homedir } from 'node:os';
import { join } from 'node:path';

// Logins and the OAuth client live here, per machine, never in the repo.
export const configDir: string = join(homedir(), '.config', 'gmail');
