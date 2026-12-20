import { gmailScope } from '../api/gmail-scope.ts';

// Basic mail settings: filters, signature, IMAP/POP, vacation. Read-only for
// anything that would make Gmail send mail by itself (see src/settings).
const SETTINGS = 'https://www.googleapis.com/auth/gmail.settings.basic';

// The Google scopes for a link: full use (read, label, draft, settings) or read-only.
export const scopeUrl = (scope: 'modify' | 'readonly'): string =>
	scope === 'readonly'
		? 'https://www.googleapis.com/auth/gmail.readonly'
		: `${gmailScope} ${SETTINGS}`;
