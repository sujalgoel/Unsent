import {
	chmodSync,
	copyFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
} from 'node:fs';
import { join } from 'node:path';
import {
	configDir,
	keychain,
	listAccounts,
	readClient,
} from '../config/index.ts';
import { accessToken } from '../api/index.ts';
import { flagText } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';

const STEPS = [
	'1. Create a project: https://console.cloud.google.com/projectcreate',
	'2. Enable the Gmail API in it: https://console.cloud.google.com/apis/library/gmail.googleapis.com',
	'3. OAuth consent screen: https://console.cloud.google.com/auth/overview → External, then Publish app on the Audience page (in Testing, Google expires logins after 7 days).',
	'4. Create a client: https://console.cloud.google.com/auth/clients/create → Desktop app → Download JSON.',
	'5. unsent setup --client ~/Downloads/client_secret_....json',
	'6. unsent link   (or unsent link --manual on a machine with no browser)',
];

function clientStatus(): { ok: boolean; detail: string } {
	try {
		const c = readClient();
		return { ok: true, detail: `client ${c.id.slice(0, 12)}…` };
	} catch (e) {
		return { ok: false, detail: (e as Error).message };
	}
}

// Logins belong to the client that made them, so replacing a working client
// file would break every account: that needs --force.
function installClient(given: string, force: boolean): void {
	if (!existsSync(given)) throw new Error(`No such file: ${given}`);
	const target = join(configDir, 'client.json');
	if (
		existsSync(target) &&
		!force &&
		readFileSync(target, 'utf8') !== readFileSync(given, 'utf8')
	)
		throw new Error(
			`${target} already exists, and every linked account depends on it. Add --force to replace it (then link each account again).`,
		);
	mkdirSync(configDir, { recursive: true, mode: 0o700 });
	copyFileSync(given, target);
	chmodSync(target, 0o600);
}

// Every linked account, each checked by getting a fresh token from Google.
async function accountStatus() {
	return Promise.all(
		listAccounts().map(async (a) => {
			const kind = a.scope === 'readonly' ? 'read-only' : 'full';
			const where = a.store ?? 'file';
			const ok = await accessToken(a).then(
				() => true,
				() => false,
			);
			return { email: a.email, kind, token: where, ok };
		}),
	);
}

// unsent setup [--client <downloaded.json>]: checks everything this tool needs,
// installs the OAuth client file if given, and says what to do next.
export async function setupCommand(_args: string[], flags: Flags) {
	const given = flagText(flags.client);
	if (given) installClient(given, flags.force === true);
	const client = clientStatus();
	const accounts = client.ok ? await accountStatus() : [];
	const next = !client.ok
		? STEPS
		: !accounts.length
			? STEPS.slice(5)
			: accounts
					.filter((a) => !a.ok)
					.map((a) => `unsent link ${a.email}`);
	return {
		configDir,
		node: process.version,
		clientJson: client,
		keychain: keychain.available(),
		accounts,
		ready: client.ok && accounts.some((a) => a.ok),
		next,
	};
}
