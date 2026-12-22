// What each exit code means, so scripts can react to the kind of failure.
export const exitCodes = {
	ok: 0,
	error: 1, // anything not listed below
	usage: 2, // wrong command, missing arguments, bad flag value
	auth: 3, // login missing, expired or not allowed (401/403)
	notFound: 4, // no such message, thread, draft or label (404)
	rateLimited: 5, // Google kept rate-limiting after the retries (429)
	google: 6, // Google-side error after the retries (5xx)
	timeout: 7, // unsent watch: the time ran out with no matching mail
	refused: 8, // UNSENT_READ_ONLY / UNSENT_ALLOW, or an account linked read-only
} as const;
