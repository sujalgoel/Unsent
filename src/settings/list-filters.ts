import type { Account, GmailFilter } from '../types/index.ts';
import { settingsRequest } from './settings-request.ts';

// Every filter on the account.
export async function listFilters(account: Account): Promise<GmailFilter[]> {
	const r = await settingsRequest<{ filter?: GmailFilter[] }>(
		account,
		'/filters',
	);
	return r.filter ?? [];
}
