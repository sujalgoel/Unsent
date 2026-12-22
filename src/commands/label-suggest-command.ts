import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { addressOf, headerValue } from '../mail/index.ts';
import { listLabels } from '../organize/index.ts';
import { listIds } from '../search/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account, GmailMessage } from '../types/index.ts';

const LOOK_BACK = 60; // earlier messages from the same sender to learn from

async function senderOf(account: Account, id: string): Promise<string> {
	const m = await gmailRequest<GmailMessage>(account, `/messages/${id}`, {
		query: { format: 'metadata', metadataHeaders: ['From'] },
	});
	return addressOf(headerValue(m, 'From'));
}

// The label ids on earlier labelled mail from this sender.
async function pastLabels(
	account: Account,
	sender: string,
): Promise<string[][]> {
	const opt = {
		max: LOOK_BACK,
		all: false,
		pageToken: undefined,
		headers: [],
		body: false,
		maxBody: 0,
	};
	const { ids } = await listIds(
		account,
		`from:${sender} has:userlabels`,
		opt,
	);
	const msgs = await mapLimit(ids, 8, (x) =>
		gmailRequest<GmailMessage>(account, `/messages/${x}`, {
			query: { format: 'minimal' },
		}),
	);
	return msgs.map((m) => m.labelIds ?? []);
}

// unsent label-suggest <account> <messageId>
// Your own labels ranked by how often you used them on mail from this sender.
export async function labelSuggestCommand([accountName, id]: string[]) {
	if (!id)
		throw new Error('Usage: unsent label-suggest <account> <messageId>');
	const account = resolveAccount(accountName);
	const sender = await senderOf(account, id);
	const past = await pastLabels(account, sender);
	const user = new Map(
		(await listLabels(account))
			.filter((l) => l.type === 'user')
			.map((l) => [l.id, l.name]),
	);
	const tally = new Map<string, number>();
	for (const ls of past)
		for (const l of ls)
			if (user.has(l)) tally.set(l, (tally.get(l) ?? 0) + 1);
	const ranked = [...tally].sort((a, b) => b[1] - a[1]).slice(0, 5);
	const share = (n: number) => +(n / (past.length || 1)).toFixed(2);
	const suggestions = ranked.map(([l, n]) => ({
		label: user.get(l),
		usedOn: n,
		share: share(n),
	}));
	return {
		account: account.email,
		sender,
		basedOn: past.length,
		suggestions,
	};
}
