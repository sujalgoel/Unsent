import { gmailScope } from '../api/gmail-scope.ts';
import { EXTRA_SCOPES } from './extra-scopes.ts';

// Basic mail settings: filters, signature, IMAP/POP, vacation. Read-only for
// anything that would make Gmail send mail by itself (see src/settings).
const SETTINGS = 'https://www.googleapis.com/auth/gmail.settings.basic';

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
