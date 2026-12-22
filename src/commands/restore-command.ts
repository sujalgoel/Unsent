import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { importMessage, readEmlSource } from '../backup/index.ts';
import { listLabels } from '../organize/index.ts';
import { flagText } from '../flags/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account, Flags } from '../types/index.ts';

const USAGE =
	'Usage: unsent restore <account> <backup folder | .eml folder | file.mbox> [--label Restored] [--inbox] [--dry-run]';

// The id of the label restored mail gets, made if it doesn't exist yet.
async function restoreLabel(account: Account, name: string): Promise<string> {
	const hit = (await listLabels(account)).find(
		(l) => l.name.toLowerCase() === name.toLowerCase(),
	);
	if (hit) return hit.id;
	return (
		await gmailRequest<{ id: string }>(account, '/labels', {
			method: 'POST',
			body: { name },
		})
	).id;
}

// unsent restore <account> <backup folder | folder of .eml | file.mbox>
//   [--label Restored] [--inbox] [--dry-run]
// Puts messages back into the mailbox (as received mail, never sent anywhere),
// labelled "Restored" and kept out of the inbox unless --inbox. A message that
// is already there (same Message-ID) is skipped, so it is safe to run twice.
export async function restoreCommand(
	[accountName, source]: string[],
	flags: Flags,
) {
	if (!source) throw new Error(USAGE);
	const emls = readEmlSource(source);
	const account = resolveAccount(accountName);
	const label = flagText(flags.label) ?? 'Restored';
	const inbox = flags.inbox === true;
	if (flags['dry-run'] === true)
		return {
			dryRun: true,
			account: account.email,
			source,
			messages: emls.length,
			label,
			inbox,
		};
	const labelIds = [
		await restoreLabel(account, label),
		...(inbox ? ['INBOX'] : []),
	];
	const results = await mapLimit(emls, 4, (eml) =>
		importMessage(account, eml, labelIds),
	);
	return report(account.email, source, label, results);
}

function report(
	email: string,
	source: string,
	label: string,
	results: { id?: string }[],
) {
	const restored = results.filter((r) => r.id).length;
	logActivity(
		`RESTORE ${email} source=${source} restored=${String(restored)}`,
	);
	return {
		account: email,
		source,
		restored,
		alreadyThere: results.length - restored,
		label,
		ids: results.flatMap((r) => (r.id ? [r.id] : [])),
	};
}
