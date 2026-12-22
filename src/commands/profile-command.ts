import { resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';

interface Profile {
	emailAddress: string;
	messagesTotal: number;
	threadsTotal: number;
	historyId: string;
}

// unsent profile <account>: the address, total messages and threads, and the
// current history id (where `watch` starts from).
export async function profileCommand([accountName]: string[]) {
	const account = resolveAccount(accountName);
	const p = await gmailRequest<Profile>(account, '/profile');
	return {
		account: p.emailAddress,
		messages: p.messagesTotal,
		threads: p.threadsTotal,
		historyId: p.historyId,
	};
}
