import { EXTRA_SCOPES, linkAccount } from '../auth/index.ts';
import { flagList } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';

// unsent link [email] [--read-only] [--manual] [--with contacts,calendar]
// Add an account through Google sign-in. --manual is for a machine with no
// browser: sign in anywhere and paste the address back. --with asks for extra
// access the contacts and calendar commands need.
export function linkCommand([hint]: string[], flags: Flags) {
	const extras = flagList(flags.with)
		.flatMap((s) => s.split(','))
		.map((s) => s.trim())
		.filter(Boolean);
	const unknown = extras.filter((e) => !EXTRA_SCOPES[e]);
	if (unknown.length)
		throw new Error(
			`--with takes ${Object.keys(EXTRA_SCOPES).join(', ')} (not ${unknown.join(', ')})`,
		);
	if (extras.length && flags['read-only'] === true)
		throw new Error('--with needs a full link, not --read-only.');
	return linkAccount(hint, {
		readOnly: flags['read-only'] === true,
		manual: flags.manual === true,
		extras,
	});
}
