import type { SendAs } from '../types/index.ts';

// The From identity for a draft: the alias asked for (must be verified in
// Gmail, or Gmail would swap it for the main address), else the default one.
export function pickSendAs(
	list: readonly SendAs[],
	wanted: string | undefined,
): SendAs {
	const fallback =
		list.find((s) => s.isDefault) ?? list.find((s) => s.primary) ?? list[0];
	if (!wanted) {
		if (!fallback) throw new Error('This account has no send-as address.');
		return fallback;
	}
	const w = wanted.toLowerCase();
	const hit =
		list.find((s) => s.email === w) ??
		list.find((s) => s.email.includes(w));
	if (!hit || !hit.verified)
		throw new Error(
			`--from ${wanted} is not a verified send-as address. Use one of: ${list
				.filter((s) => s.verified)
				.map((s) => s.email)
				.join(', ')}`,
		);
	return hit;
}
