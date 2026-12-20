import { resultCache } from '../config/index.ts';

// gmail cache-clear: forget every cached search result (see search --cache).
export function cacheClearCommand() {
	return { cleared: resultCache.clear() };
}
