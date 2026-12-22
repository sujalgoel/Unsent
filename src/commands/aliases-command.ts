import { resolveAccount } from '../config/index.ts';
import { listSendAs } from '../drafts/index.ts';

// unsent aliases <account>: the "Send mail as" addresses --from accepts.
export async function aliasesCommand([accountName]: string[]) {
	const account = resolveAccount(accountName);
	const list = await listSendAs(account);
	return list.map((s) => ({
		email: s.email,
		name: s.name || undefined,
		default: s.isDefault,
		verified: s.verified,
		hasSignature: Boolean(s.signature),
	}));
}
