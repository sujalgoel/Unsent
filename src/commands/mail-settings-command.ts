import { resolveAccount } from '../config/index.ts';
import { settingsRequest } from '../settings/index.ts';

const PARTS: [string, string][] = [
	['vacation', '/vacation'],
	['imap', '/imap'],
	['pop', '/pop'],
	['autoForwarding', '/autoForwarding'],
	['forwardingAddresses', '/forwardingAddresses'],
	['delegates', '/delegates'],
	['language', '/language'],
];

// gmail mail-settings <account>: vacation reply, IMAP, POP, auto-forwarding,
// forwarding addresses, delegates and language, read-only. A part Google
// won't show (Workspace-only, or not allowed) says why instead of failing.
export async function mailSettingsCommand([accountName]: string[]) {
	const account = resolveAccount(accountName);
	const parts = await Promise.all(
		PARTS.map(
			async ([key, path]) =>
				[
					key,
					await settingsRequest<unknown>(account, path).catch(
						(e: unknown) => ({
							unavailable: (e as Error).message.slice(0, 160),
						}),
					),
				] as const,
		),
	);
	return { account: account.email, ...Object.fromEntries(parts) };
}
