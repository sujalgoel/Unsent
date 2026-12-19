import type { MessageSummary } from './message-summary.ts';

// One line of search output: a message, an account's error, or the token for
// that account's next page.
export type SearchRow =
	| MessageSummary
	| { account: string; error: string }
	| { account: string; nextPageToken: string };
