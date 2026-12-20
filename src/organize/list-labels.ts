import { gmailRequest } from '../api/index.ts';
import type { Account, GmailLabel } from '../types/index.ts';

// Every label of an account (system and user), without counts.
export async function listLabels(account: Account): Promise<GmailLabel[]> {
	const r = await gmailRequest<{ labels?: GmailLabel[] }>(account, '/labels');
	return r.labels ?? [];
}
