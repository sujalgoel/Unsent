import { listAccounts, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { summarizeMessage, metadataQuery } from '../mail/index.ts';
import type {
	Account,
	Flags,
	GmailMessage,
	MessageSummary,
} from '../types/index.ts';
import { flagText } from './flag-text.ts';
import { limitFromFlag } from './limit-from-flag.ts';

const HEADERS = ['From', 'To', 'Cc', 'Subject', 'Date'];
const MAX_PER_ACCOUNT = 50; // Gmail allows more, but a search should stay quick

type SearchRow = MessageSummary | { account: string; error: string };

async function searchOne(
	account: Account,
	query: string,
	max: number,
): Promise<SearchRow[]> {
	try {
		const list = await gmailRequest<{ messages?: { id: string }[] }>(
			account,
			'/messages',
			{ query: { q: query, maxResults: String(max) } },
		);
		const meta = metadataQuery(HEADERS);
		const read = async (id: string): Promise<MessageSummary> =>
			summarizeMessage(
				account,
				await gmailRequest<GmailMessage>(
					account,
					`/messages/${id}?${meta}`,
				),
			);
		return await Promise.all((list.messages ?? []).map((m) => read(m.id)));
	} catch (e) {
		return [{ account: account.email, error: (e as Error).message }];
	}
}

// gmail search "<query>" [--account a] [--max n]: every account unless one is named.
export async function searchCommand(
	[query = '']: string[],
	flags: Flags,
): Promise<SearchRow[]> {
	const named = flagText(flags.account);
	const accounts = named ? [resolveAccount(named)] : listAccounts();
	const max = limitFromFlag(flags.max, 15, MAX_PER_ACCOUNT);
	const results = await Promise.all(
		accounts.map((a) => searchOne(a, query, max)),
	);
	const time = (r: SearchRow): number =>
		'date' in r ? Date.parse(r.date) || 0 : 0;
	return results.flat().sort((a, b) => time(b) - time(a));
}
