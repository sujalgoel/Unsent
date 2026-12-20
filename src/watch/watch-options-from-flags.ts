import { flagText } from '../flags/index.ts';
import { parseDuration } from '../util/index.ts';
import type { Flags, WatchOptions } from '../types/index.ts';

const MAX_TIMEOUT = 24 * 3_600_000; // a watch never runs longer than a day
const MIN_INTERVAL = 5000; // and never checks more often than every 5 seconds

// --timeout 30m (default 30m, at most 24h), --interval 30s (default, at least 5s), --stream
export function watchOptionsFromFlags(
	query: string,
	flags: Flags,
): WatchOptions {
	const timeoutMs = Math.min(
		parseDuration(flagText(flags.timeout) ?? '30m'),
		MAX_TIMEOUT,
	);
	const intervalMs = Math.max(
		parseDuration(flagText(flags.interval) ?? '30s'),
		MIN_INTERVAL,
	);
	return { query, timeoutMs, intervalMs, stream: flags.stream === true };
}
