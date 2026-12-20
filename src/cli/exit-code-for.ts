import { ApiError } from '../api/index.ts';
import { exitCodes } from './exit-codes.ts';

const USAGE =
	/^(Usage:|Say |Say which|No messages:|--|Unknown command|At most |A draft needs)/;
const AUTH =
	/login is no longer valid|No Gmail accounts are linked|No linked account matches/;
const NOT_FOUND =
	/^No label "|has no attachment named|has no messages to reply/;

// The exit code for a failure, from the HTTP status or the kind of message.
export function exitCodeFor(e: unknown): number {
	if (e instanceof ApiError) {
		if (e.status === 401 || e.status === 403) return exitCodes.auth;
		if (e.status === 404) return exitCodes.notFound;
		if (e.status === 429) return exitCodes.rateLimited;
		if (e.status >= 500) return exitCodes.google;
		return exitCodes.error;
	}
	const msg = e instanceof Error ? e.message : String(e);
	if (msg.startsWith('Timed out')) return exitCodes.timeout;
	if (USAGE.test(msg)) return exitCodes.usage;
	if (AUTH.test(msg)) return exitCodes.auth;
	if (NOT_FOUND.test(msg)) return exitCodes.notFound;
	return exitCodes.error;
}
