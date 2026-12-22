import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { humanBytes, scanMessages, type Scanned } from '../analytics/index.ts';
import { flagText } from '../flags/index.ts';
import type { Account, Flags } from '../types/index.ts';

// For the whole mailbox, an estimate of the total from the average message,
// when there are more messages than were read.
async function estimate(
	account: Account,
	query: string,
	msgs: Scanned[],
	avg: number,
) {
	if (query) return {};
	const total = (
		await gmailRequest<{ messagesTotal: number }>(account, '/profile')
	).messagesTotal;
	if (total <= msgs.length) return {};
	return {
		totalMessages: total,
		estimatedTotal: humanBytes(Math.round(avg * total)),
		note: 'estimate from the newest messages',
	};
}

// unsent size <account> [--query "<search>"] [--scan 2000]
// How much space mail takes: the exact total for the messages read, the
// average, the biggest, and an estimate for the whole mailbox.
export async function sizeCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const query = flagText(flags.query) ?? '';
	const msgs = await scanMessages(
		account,
		query,
		Number(flagText(flags.scan) ?? 2000) || 2000,
		[],
	);
	const bytes = msgs.reduce((n, m) => n + (m.sizeEstimate ?? 0), 0);
	const avg = msgs.length ? bytes / msgs.length : 0;
	const biggest = [...msgs].sort(
		(a, b) => (b.sizeEstimate ?? 0) - (a.sizeEstimate ?? 0),
	)[0];
	return {
		account: account.email,
		query: query || '(whole mailbox)',
		scanned: msgs.length,
		scannedBytes: bytes,
		scannedSize: humanBytes(bytes),
		averageSize: humanBytes(Math.round(avg)),
		biggest: biggest
			? { id: biggest.id, size: humanBytes(biggest.sizeEstimate ?? 0) }
			: undefined,
		...(await estimate(account, query, msgs, avg)),
	};
}
