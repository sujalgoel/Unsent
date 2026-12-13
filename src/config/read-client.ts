import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { configDir } from './config-dir.ts';

interface ClientJson {
	client_id?: string;
	client_secret?: string;
}
interface ClientFile extends ClientJson {
	installed?: ClientJson;
	web?: ClientJson;
}

// The OAuth client JSON downloaded from Google Cloud (Desktop app).
export function readClient(): { id: string; secret: string } {
	const path = join(configDir, 'client.json');
	let raw: ClientFile;
	try {
		raw = JSON.parse(readFileSync(path, 'utf8')) as ClientFile;
	} catch (e) {
		throw new Error(
			`Cannot read the OAuth client at ${path} (${(e as Error).message}). See the README setup.`,
			{ cause: e },
		);
	}
	const c = raw.installed ?? raw.web ?? raw;
	if (!c.client_id || !c.client_secret)
		throw new Error(`${path} has no client_id or client_secret.`);
	return { id: c.client_id, secret: c.client_secret };
}
