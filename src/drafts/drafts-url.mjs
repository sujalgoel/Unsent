// The Gmail web link to an account's Drafts folder.
export function draftsUrl(account) {
	return `https://mail.google.com/mail/u/${encodeURIComponent(account.email)}/#drafts`;
}
