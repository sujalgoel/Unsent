import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { flagList, flagText } from '../flags/index.ts';
import { findLabel, listLabels } from '../organize/index.ts';
import type { Account, Flags } from '../types/index.ts';

const USAGE =
	'Usage: unsent push-start <account> --topic projects/<project>/topics/<topic> [--label INBOX]';

// Label names or ids to ids.
async function labelIds(account: Account, names: string[]): Promise<string[]> {
	if (!names.length) return [];
	const labels = await listLabels(account);
	return names.map((n) => findLabel(labels, n).id);
}

// unsent push-start <account> --topic projects/<p>/topics/<t> [--label INBOX]...
// Asks Gmail to notify a Google Cloud Pub/Sub topic whenever mail changes.
// The topic must let gmail-api-push@system.gserviceaccount.com publish to it.
// Gmail stops after 7 days unless this is run again.
export async function pushStartCommand([accountName]: string[], flags: Flags) {
	const topic = flagText(flags.topic);
	if (!topic || !/^projects\/[^/]+\/topics\/[^/]+$/.test(topic))
		throw new Error(USAGE);
	const account = resolveAccount(accountName);
	const ids = await labelIds(account, flagList(flags.label));
	const filter = ids.length
		? { labelIds: ids, labelFilterBehavior: 'include' }
		: {};
	const r = await gmailRequest<{ historyId: string; expiration: string }>(
		account,
		'/watch',
		{ method: 'POST', body: { topicName: topic, ...filter } },
	);
	logActivity(
		`PUSH_START ${account.email} topic=${topic} labels=${ids.join(',')}`,
	);
	const expires = new Date(Number(r.expiration)).toISOString();
	return { account: account.email, topic, historyId: r.historyId, expires };
}
