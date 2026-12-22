import { listAccounts, resolveAccount } from '../config/index.ts';
import { flagText } from '../flags/index.ts';
import { runWatch, watchOptionsFromFlags } from '../watch/index.ts';
import type { Flags } from '../types/index.ts';

// unsent watch "<search>" [--account a] [--timeout 30m] [--interval 30s] [--stream]
// Waits for new mail matching the search. Without --stream it prints the first
// match(es) and exits 0, or exits 7 when the timeout passes. With --stream it
// prints each new match as one JSON line as it arrives, until the timeout.
export async function watchCommand([query = '']: string[], flags: Flags) {
	const opt = watchOptionsFromFlags(query, flags);
	const named = flagText(flags.account);
	const accounts = named ? [resolveAccount(named)] : listAccounts();
	if (!accounts.length)
		throw new Error('No Gmail accounts are linked. Run: unsent link');
	const print = (m: unknown) =>
		process.stdout.write(`${JSON.stringify(m)}\n`);
	const found = await runWatch(
		accounts,
		opt,
		opt.stream ? print : () => undefined,
	);
	return opt.stream ? undefined : found;
}
