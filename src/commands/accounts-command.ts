import { listAccounts } from '../config/index.ts';
import { draftsUrl } from '../drafts/index.ts';

// unsent accounts
export function accountsCommand(): { email: string; drafts: string }[] {
	return listAccounts().map((a) => ({
		email: a.email,
		drafts: draftsUrl(a),
	}));
}
