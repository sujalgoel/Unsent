import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { listLabels } from '../organize/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account, GmailLabel } from '../types/index.ts';

const SYSTEM = [
	'INBOX',
	'UNREAD',
	'STARRED',
	'IMPORTANT',
	'SENT',
	'DRAFT',
	'SPAM',
	'TRASH',
];

const row = (l: GmailLabel) => ({
	name: l.name,
	messages: l.messagesTotal ?? 0,
	unread: l.messagesUnread ?? 0,
	threads: l.threadsTotal ?? 0,
});

// Every user label and Gmail's main folders, with their counts.
async function countedLabels(account: Account): Promise<GmailLabel[]> {
	const wanted = (await listLabels(account)).filter(
		(l) => l.type === 'user' || SYSTEM.includes(l.id),
	);
	return mapLimit(wanted, 8, (l) =>
		gmailRequest<GmailLabel>(account, `/labels/${l.id}`),
	);
}

// unsent stats <account>: totals for the mailbox, Gmail's own folders, and your
// labels (biggest first).
export async function statsCommand([accountName]: string[]) {
	const account = resolveAccount(accountName);
	const profile = await gmailRequest<{
		messagesTotal: number;
		threadsTotal: number;
	}>(account, '/profile');
	const full = await countedLabels(account);
	const system = Object.fromEntries(
		full
			.filter((l) => l.type === 'system')
			.map((l) => [l.id.toLowerCase(), row(l)]),
	);
	const labels = full
		.filter((l) => l.type === 'user')
		.map(row)
		.sort((a, b) => b.messages - a.messages);
	return {
		account: account.email,
		messages: profile.messagesTotal,
		threads: profile.threadsTotal,
		system,
		labels,
	};
}
