import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { configDir } from './config-dir.mjs';

// The OAuth client JSON downloaded from Google Cloud (Desktop app).
export function readClient() {
	const path = join(configDir, 'client.json');
	let raw;
	try {
		raw = JSON.parse(readFileSync(path, 'utf8'));
	} catch (e) {
		throw new Error(
			`Cannot read the OAuth client at ${path} (${e.message}). See the README setup.`,
			{ cause: e },
		);
	}
	const c = raw.installed ?? raw.web ?? raw;
	if (!c.client_id || !c.client_secret)
		throw new Error(`${path} has no client_id or client_secret.`);
	return { id: c.client_id, secret: c.client_secret };
}
