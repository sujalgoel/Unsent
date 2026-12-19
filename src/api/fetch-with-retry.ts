import { requestTimeoutMs } from './request-timeout.ts';

const MAX_TRIES = 4; // a fixed ceiling: the first try plus three retries
const MAX_WAIT_MS = 8000;
const RETRY_STATUS = new Set([429, 500, 502, 503, 504]);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// How long to wait before the next try: Google's Retry-After if it sent one,
// otherwise exponential backoff with a little jitter, never above 8 s.
function waitMs(res: Response | undefined, attempt: number): number {
	const after = Number(res?.headers.get('retry-after'));
	if (Number.isFinite(after) && after > 0)
		return Math.min(after * 1000, MAX_WAIT_MS);
	return Math.min(500 * 2 ** attempt + Math.random() * 250, MAX_WAIT_MS);
}

// fetch, retried on rate limits, Google-side errors and dropped connections.
// Anything else (400, 401, 403, 404) is returned at once for the caller to report.
export async function fetchWithRetry(
	url: string,
	init: RequestInit,
): Promise<Response> {
	for (let attempt = 0; ; attempt++) {
		let res: Response | undefined;
		try {
			res = await fetch(url, {
				...init,
				signal: AbortSignal.timeout(requestTimeoutMs),
			});
			if (!RETRY_STATUS.has(res.status) || attempt === MAX_TRIES - 1)
				return res;
		} catch (err) {
			if (attempt === MAX_TRIES - 1) throw err;
		}
		await sleep(waitMs(res, attempt));
	}
}
