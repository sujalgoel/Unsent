import type { Account } from '../types/index.ts';

// The Gmail web link to an account's Drafts folder.
export function draftsUrl(account: Account): string {
	return `https://mail.google.com/mail/u/${encodeURIComponent(account.email)}/#drafts`;
}
