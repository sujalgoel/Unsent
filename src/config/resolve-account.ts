import type { Account } from '../types/index.ts';
import { listAccounts } from './list-accounts.ts';

// Find an account by its full address or a unique part of it ("work").
export function resolveAccount(name: string | undefined): Account {
	const all = listAccounts();
	const emails = all.map((a) => a.email).join(', ');
	if (!all.length)
		throw new Error('No Gmail accounts are linked. Run: gmail link');
	if (!name) throw new Error(`Say which account: ${emails}`);
	const n = name.toLowerCase().trim();
	const exact = all.find((a) => a.email === n);
	if (exact) return exact;
	const hits = all.filter((a) => a.email.includes(n));
	const [only] = hits;
	if (hits.length === 1 && only) return only;
	if (hits.length > 1)
		throw new Error(
			`"${name}" matches more than one account: ${hits.map((a) => a.email).join(', ')}`,
		);
	throw new Error(`No linked account matches "${name}". Linked: ${emails}`);
}
