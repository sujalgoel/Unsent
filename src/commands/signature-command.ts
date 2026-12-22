import { readFileSync } from 'node:fs';
import { logActivity, resolveAccount } from '../config/index.ts';
import { listSendAs } from '../drafts/index.ts';
import { settingsRequest } from '../settings/index.ts';
import { flagText } from '../flags/index.ts';
import type { Account, Flags } from '../types/index.ts';

// The address whose signature to use: --from, or the default one.
async function addressFor(account: Account, from: string | undefined) {
	const all = await listSendAs(account);
	const hit = from
		? all.find((s) => s.email === from.toLowerCase())
		: (all.find((s) => s.isDefault) ?? all[0]);
	if (!hit)
		throw new Error(
			`No send-as address ${from ?? ''} on ${account.email}. See unsent aliases.`,
		);
	return hit;
}

// unsent signature <account> [--from alias]: show the signature (HTML).
// unsent signature <account> --set-file sig.html | --set "<b>Text</b>" [--dry-run]: change it.
export async function signatureCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const sa = await addressFor(account, flagText(flags.from));
	const file = flagText(flags['set-file']);
	const next = file ? readFileSync(file, 'utf8') : flagText(flags.set);
	if (next === undefined)
		return {
			account: account.email,
			from: sa.email,
			signature: sa.signature,
		};
	if (flags['dry-run'] === true)
		return { dryRun: true, from: sa.email, now: sa.signature, would: next };
	await settingsRequest(account, `/sendAs/${encodeURIComponent(sa.email)}`, {
		method: 'PATCH',
		body: { signature: next },
	});
	logActivity(
		`SIGNATURE ${account.email} from=${sa.email} old=${JSON.stringify(sa.signature)}`,
	);
	return {
		account: account.email,
		from: sa.email,
		signature: next,
		was: sa.signature,
	};
}
