import { anthropicKey, logActivity } from '../config/index.ts';
import { readSecret } from '../util/index.ts';
import type { Flags } from '../types/index.ts';

const USAGE = 'Usage: unsent anthropic-key set [--keychain] | show | remove';

// "sk-ant-api03…wxyz": the key's type and last 4, enough to tell keys apart
// and nothing of the secret part beyond that.
const mask = (key: string) =>
	`${/^sk-ant-[a-z]+\d*/.exec(key)?.[0] ?? 'sk-ant'}…${key.slice(-4)}`;

async function set(flags: Flags) {
	const key = await readSecret('Anthropic API key (it will not show): ');
	if (!/^sk-ant-[\w-]{20,}$/.test(key))
		throw new Error(
			'That does not look like an Anthropic API key (they start with sk-ant-). Nothing was saved.',
		);
	const where = flags.keychain === true ? 'keychain' : 'file';
	anthropicKey.save(key, where);
	logActivity(`ANTHROPIC_KEY_SET ${where} ${mask(key)}`);
	return { saved: mask(key), where };
}

// unsent anthropic-key set [--keychain]   reads the key from a hidden prompt, or stdin
// unsent anthropic-key show                where it is, masked
// unsent anthropic-key remove              forgets it
// The key `summarize` uses when ANTHROPIC_API_KEY isn't set.
export async function anthropicKeyCommand([action]: string[], flags: Flags) {
	if (action === 'set') return set(flags);
	if (action === 'show') {
		const k = anthropicKey.load();
		const env = Boolean(process.env['ANTHROPIC_API_KEY']);
		return k
			? { saved: mask(k.key), where: k.where, overriddenByEnv: env }
			: { saved: null, usingEnv: env };
	}
	if (action === 'remove') {
		const removed = anthropicKey.remove();
		if (removed) logActivity('ANTHROPIC_KEY_REMOVE');
		return { removed };
	}
	throw new Error(USAGE);
}
