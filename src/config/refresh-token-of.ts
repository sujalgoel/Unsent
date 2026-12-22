import type { Account } from '../types/index.ts';
import { keychain } from './keychain.ts';

// An account's refresh token, from its file or the OS keychain.
export function refreshTokenOf(account: Account): string {
	const token =
		account.store === 'keychain'
			? keychain.read(account.email)
			: account.refresh_token;
	if (!token)
		throw new Error(
			`${account.email}: the login is no longer valid (no saved token${account.store === 'keychain' ? ' in the keychain' : ''}). Link it again: unsent link ${account.email}`,
		);
	return token;
}
