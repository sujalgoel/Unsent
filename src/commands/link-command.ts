import { linkAccount } from '../auth/index.ts';
import type { Flags } from '../types/index.ts';

// gmail link [email] [--read-only] [--manual]: add an account through Google
// sign-in. --manual is for a machine with no browser: sign in anywhere and
// paste the address back.
export function linkCommand([hint]: string[], flags: Flags) {
	return linkAccount(hint, {
		readOnly: flags['read-only'] === true,
		manual: flags.manual === true,
	});
}
