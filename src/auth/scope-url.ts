import { gmailScope } from '../api/gmail-scope.ts';

// The Google scope for a link: full use (read, label, draft) or read-only.
export const scopeUrl = (scope: 'modify' | 'readonly'): string =>
	scope === 'readonly'
		? 'https://www.googleapis.com/auth/gmail.readonly'
		: gmailScope;
