import { listAccounts } from '../config/index.mjs';
import { draftsUrl } from '../drafts/index.mjs';

// gmail accounts
export function accountsCommand() {
	return listAccounts().map((a) => ({
		email: a.email,
		drafts: draftsUrl(a),
	}));
}
