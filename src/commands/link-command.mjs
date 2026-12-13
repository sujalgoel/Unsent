import { linkAccount } from '../auth/index.mjs';

// gmail link [email]: add an account through Google sign-in.
export function linkCommand([hint]) {
	return linkAccount(hint);
}
