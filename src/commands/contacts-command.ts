import { resolveAccount } from '../config/index.ts';
import { findContacts } from '../contacts/index.ts';

// unsent contacts <account> "<name>": people matching a name and their
// addresses, from your contacts and everyone you've emailed. Needs a login
// made with --with contacts.
export async function contactsCommand([accountName, name]: string[]) {
	if (!name) throw new Error('Usage: unsent contacts <account> "<name>"');
	const account = resolveAccount(accountName);
	return {
		account: account.email,
		query: name,
		contacts: await findContacts(account, name),
	};
}
