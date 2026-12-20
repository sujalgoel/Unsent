import { gmailScope } from '../api/gmail-scope.ts';

// Basic mail settings: filters, signature, IMAP/POP, vacation. Read-only for
// anything that would make Gmail send mail by itself (see src/settings).
const SETTINGS = 'https://www.googleapis.com/auth/gmail.settings.basic';

// Optional extras, asked for only with `gmail link --with contacts,calendar`.
export const EXTRA_SCOPES: Record<string, string[]> = {
	contacts: [
		'https://www.googleapis.com/auth/contacts.readonly',
		'https://www.googleapis.com/auth/contacts.other.readonly',
	],
	calendar: [
		'https://www.googleapis.com/auth/calendar.events',
		'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
	],
};

// The Google scopes for a link: full use (read, label, draft, settings) or
// read-only, plus any extras.
export function scopeUrl(
	scope: 'modify' | 'readonly',
	extras: string[] = [],
): string {
	const base =
		scope === 'readonly'
			? ['https://www.googleapis.com/auth/gmail.readonly']
			: [gmailScope, SETTINGS];
	return [...base, ...extras.flatMap((e) => EXTRA_SCOPES[e] ?? [])].join(' ');
}
