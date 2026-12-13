import { listAccounts, resolveAccount } from '../config/index.mjs';
import { gmailRequest } from '../api/index.mjs';
import { summarizeMessage, metadataQuery } from '../mail/index.mjs';

const HEADERS = ['From', 'To', 'Cc', 'Subject', 'Date'];
const MAX_PER_ACCOUNT = 50; // Gmail allows more, but a search should stay quick

async function searchOne(account, query, max) {
	try {
		const list = await gmailRequest(account, '/messages', {
			query: { q: query, maxResults: String(max) },
		});
		const meta = metadataQuery(HEADERS);
		return Promise.all(
			(list.messages ?? []).map(async (m) =>
				summarizeMessage(
					account,
					await gmailRequest(account, `/messages/${m.id}?${meta}`),
				),
			),
		);
	} catch (e) {
		return [{ account: account.email, error: e.message }];
	}
}

// gmail search "<query>" [--account a] [--max n]: every account unless one is named.
export async function searchCommand([query = ''], flags) {
	const accounts = flags.account
		? [resolveAccount(flags.account)]
		: listAccounts();
	const max = Math.min(Math.max(1, Number(flags.max) || 15), MAX_PER_ACCOUNT);
	const results = await Promise.all(
		accounts.map((a) => searchOne(a, query, max)),
	);
	const time = (m) => Date.parse(m.date) || 0;
	return results.flat().sort((a, b) => time(b) - time(a));
}
