import { resolveAccount } from '../config/index.ts';
import { rankSenders, scanMessages } from '../analytics/index.ts';
import { flagText } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';

// unsent top-senders <account> [--query "in:inbox"] [--scan 500] [--top 20] [--by domain]
// Who sends you the most, from the newest messages matching the query.
export async function topSendersCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const query = flagText(flags.query) ?? 'in:inbox';
	const scan = Number(flagText(flags.scan) ?? 500) || 500;
	const top = Number(flagText(flags.top) ?? 20) || 20;
	const byDomain = flagText(flags.by) === 'domain';
	const msgs = await scanMessages(account, query, scan, [
		'From',
		'Date',
		'Subject',
	]);
	return {
		account: account.email,
		query,
		scanned: msgs.length,
		by: byDomain ? 'domain' : 'sender',
		senders: rankSenders(msgs, byDomain, top),
	};
}
