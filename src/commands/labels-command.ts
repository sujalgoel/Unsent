import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { listLabels } from '../organize/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Flags, GmailLabel } from '../types/index.ts';

// unsent labels <account> [--counts] [--user]
// Every label; --counts adds message/unread totals; --user hides Gmail's own labels.
export async function labelsCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	let labels = await listLabels(account);
	if (flags.user === true) labels = labels.filter((l) => l.type === 'user');
	if (flags.counts === true)
		labels = await mapLimit(labels, 8, (l) =>
			gmailRequest<GmailLabel>(account, `/labels/${l.id}`),
		);
	return labels
		.map((l) => ({
			id: l.id,
			name: l.name,
			type: l.type,
			messages: l.messagesTotal,
			unread: l.messagesUnread,
		}))
		.sort((a, b) =>
			a.type === b.type
				? a.name.localeCompare(b.name)
				: a.type === 'system'
					? -1
					: 1,
		);
}
