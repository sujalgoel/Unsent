import { linkAccount } from '../auth/index.ts';

// gmail link [email]: add an account through Google sign-in.
export function linkCommand([hint]: string[]): ReturnType<typeof linkAccount> {
	return linkAccount(hint);
}
