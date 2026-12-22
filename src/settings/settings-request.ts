import { ApiError, gmailRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';

type Options = Parameters<typeof gmailRequest>[2];

// A call under /settings. Logins made before settings access was added get a
// 403 from Google; say how to fix it instead of passing on Google's wording.
export async function settingsRequest<T>(
	account: Account,
	path: string,
	options: Options = {},
): Promise<T> {
	try {
		return await gmailRequest<T>(account, `/settings${path}`, options);
	} catch (e) {
		if (
			e instanceof ApiError &&
			e.status === 403 &&
			/scope|insufficient/i.test(e.message)
		)
			throw new ApiError(
				`${account.email} was linked before settings access was added. Link it again to allow it: unsent link ${account.email}`,
				403,
			);
		throw e;
	}
}
