import { ApiError } from '../api/index.ts';
import { exitCodes } from './exit-codes.ts';

// Failures that aren't HTTP errors, by their message, first match wins.
const BY_MESSAGE: [RegExp, number][] = [
	[/^Timed out/, exitCodes.timeout],
	[/is linked read-only|UNSENT_READ_ONLY|UNSENT_ALLOW/, exitCodes.refused],
	[
		/^(Usage:|Say |Say which|No messages:|--|Unknown command|At most |A draft needs|Not a valid Gmail id)/,
		exitCodes.usage,
	],
	[
		/login is no longer valid|No Gmail accounts are linked|No linked account matches|No Anthropic credentials|was linked without/,
		exitCodes.auth,
	],
	[
		/^No label "|has no attachment named|has no messages to reply/,
		exitCodes.notFound,
	],
];

function byStatus(status: number): number {
	if (status === 401 || status === 403) return exitCodes.auth;
	if (status === 404) return exitCodes.notFound;
	if (status === 429) return exitCodes.rateLimited;
	if (status >= 500) return exitCodes.google;
	return exitCodes.error;
}

// The exit code for a failure, from the HTTP status or the kind of message.
export function exitCodeFor(e: unknown): number {
	if (e instanceof ApiError) return byStatus(e.status);
	const msg = e instanceof Error ? e.message : String(e);
	return BY_MESSAGE.find(([re]) => re.test(msg))?.[1] ?? exitCodes.error;
}
