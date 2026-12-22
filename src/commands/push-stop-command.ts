import { logActivity, resolveAccount } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';

// unsent push-stop <account>: stop the Pub/Sub notifications push-start set up.
export async function pushStopCommand([accountName]: string[]) {
	const account = resolveAccount(accountName);
	await gmailRequest(account, '/stop', { method: 'POST' });
	logActivity(`PUSH_STOP ${account.email}`);
	return { account: account.email, stopped: true };
}
