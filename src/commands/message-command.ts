import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { flagText } from '../flags/index.ts';
import { fullMessage, trimBody } from '../mail/index.ts';
import { mapLimit } from '../util/index.ts';
import type {
	Account,
	Flags,
	FullMessage,
	GmailMessage,
} from '../types/index.ts';

const MAX_IDS = 100;

async function readOne(
	account: Account,
	id: string,
	maxBody: number,
): Promise<FullMessage> {
	const m = await gmailRequest<GmailMessage>(account, `/messages/${id}`, {
		query: { format: 'full' },
	});
	const full = fullMessage(account, m);
	return { ...full, body: trimBody(full.body, maxBody) };
}

// unsent message <account> <messageId> [more ids...] [--max-body n]
// One id gives one message; several give a list, read 8 at a time.
export async function messageCommand(
	[accountName, ...ids]: string[],
	flags: Flags,
) {
	if (!ids.length)
		throw new Error(
			'Usage: unsent message <account> <messageId> [more ids]',
		);
	if (ids.length > MAX_IDS)
		throw new Error(`At most ${MAX_IDS} ids at once.`);
	const account = resolveAccount(accountName);
	const maxBody = Number(flagText(flags['max-body']) ?? 0) || 0;
	const list = await mapLimit(ids, 8, (id) => readOne(account, id, maxBody));
	return list.length === 1 ? list[0] : list;
}
