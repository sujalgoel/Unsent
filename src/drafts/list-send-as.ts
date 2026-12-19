import { gmailRequest } from '../api/index.ts';
import type { Account, SendAs } from '../types/index.ts';

interface ApiSendAs {
	sendAsEmail: string;
	displayName?: string;
	isPrimary?: boolean;
	isDefault?: boolean;
	verificationStatus?: string;
	signature?: string;
}

// The account's "Send mail as" addresses, with their signatures.
export async function listSendAs(account: Account): Promise<SendAs[]> {
	const r = await gmailRequest<{ sendAs?: ApiSendAs[] }>(
		account,
		'/settings/sendAs',
	);
	return (r.sendAs ?? []).map((s) => ({
		email: s.sendAsEmail.toLowerCase(),
		name: s.displayName ?? '',
		primary: Boolean(s.isPrimary),
		isDefault: Boolean(s.isDefault),
		verified: Boolean(s.isPrimary) || s.verificationStatus === 'accepted',
		signature: s.signature ?? '',
	}));
}
