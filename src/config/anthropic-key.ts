import {
	existsSync,
	mkdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { configDir } from './config-dir.ts';
import { keychain } from './keychain.ts';

const ITEM = 'anthropic-api-key'; // the keychain item's account name
const IN_KEYCHAIN = '@keychain'; // what the file holds when the key is in the keychain
const file = () => join(configDir, 'anthropic-key');

export type KeyStore = 'file' | 'keychain';

// The Anthropic API key `summarize` uses, saved once so it needn't live in a
// shell profile. A file readable only by this user works on every OS; the OS
// keychain (macOS, or Linux Secret Service) is the option where there is one.
export const anthropicKey = {
	save(key: string, where: KeyStore): void {
		mkdirSync(configDir, { recursive: true, mode: 0o700 });
		if (where === 'keychain') {
			if (!keychain.available())
				throw new Error(
					'No OS keychain here (macOS, or Linux with secret-tool). Leave out --keychain to keep it in a file.',
				);
			keychain.write(ITEM, key);
			if (keychain.read(ITEM) !== key)
				throw new Error(
					'The keychain did not give the key back; nothing was saved.',
				);
			writeFileSync(file(), IN_KEYCHAIN, { mode: 0o600 });
		} else {
			writeFileSync(file(), key, { mode: 0o600 });
			keychain.remove(ITEM); // moved to the file: no copy left behind
		}
	},
	load(): { key: string; where: KeyStore } | undefined {
		if (!existsSync(file())) return undefined;
		const text = readFileSync(file(), 'utf8').trim();
		if (text !== IN_KEYCHAIN)
			return text ? { key: text, where: 'file' } : undefined;
		const key = keychain.read(ITEM);
		return key ? { key, where: 'keychain' } : undefined;
	},
	remove(): boolean {
		const had = existsSync(file());
		if (had && readFileSync(file(), 'utf8').trim() === IN_KEYCHAIN)
			keychain.remove(ITEM);
		rmSync(file(), { force: true });
		return had;
	},
};
