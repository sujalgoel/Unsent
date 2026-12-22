import { logActivity, resolveAccount } from '../config/index.ts';
import { settingsRequest } from '../settings/index.ts';
import type { Flags } from '../types/index.ts';

// unsent imap|pop <account> on|off [--dry-run]: turn IMAP or POP access on or off.
// (Reading mail over IMAP/POP; neither sends anything.)
export async function mailAccessSet(
	kind: 'imap' | 'pop',
	[accountName, state]: string[],
	flags: Flags,
) {
	if (state !== 'on' && state !== 'off')
		throw new Error(`Usage: unsent ${kind} <account> on|off`);
	const account = resolveAccount(accountName);
	const now = await settingsRequest<Record<string, unknown>>(
		account,
		`/${kind}`,
	);
	const body =
		kind === 'imap'
			? { ...now, enabled: state === 'on' }
			: { ...now, accessWindow: state === 'on' ? 'allMail' : 'disabled' };
	if (flags['dry-run'] === true)
		return { dryRun: true, account: account.email, now, would: body };
	const after = await settingsRequest<unknown>(account, `/${kind}`, {
		method: 'PUT',
		body,
	});
	logActivity(
		`${kind.toUpperCase()}_${state.toUpperCase()} ${account.email}`,
	);
	return { account: account.email, [kind]: after };
}
