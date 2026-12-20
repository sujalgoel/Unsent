import { googleRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';

interface Person {
	names?: { displayName?: string }[];
	emailAddresses?: { value?: string }[];
}
interface SearchResult {
	results?: { person: Person }[];
}

export interface Contact {
	name: string;
	emails: string[];
	source: 'contacts' | 'other';
}

const PEOPLE = 'https://people.googleapis.com/v1';

const toContact = (p: Person, source: Contact['source']): Contact => ({
	name: p.names?.[0]?.displayName ?? '',
	emails: (p.emailAddresses ?? []).flatMap((e) =>
		e.value ? [e.value.toLowerCase()] : [],
	),
	source,
});

async function search(
	account: Account,
	path: string,
	query: string,
): Promise<SearchResult> {
	const q = new URLSearchParams({
		query,
		readMask: 'names,emailAddresses',
		pageSize: '30',
	});
	return googleRequest<SearchResult>(account, `${PEOPLE}/${path}?${q}`);
}

// People matching a name, from saved contacts and from "other contacts"
// (everyone you've emailed). Google asks for one empty search first to warm
// its index, so that comes first.
export async function findContacts(
	account: Account,
	name: string,
): Promise<Contact[]> {
	await Promise.all([
		search(account, 'people:searchContacts', ''),
		search(account, 'otherContacts:search', ''),
	]);
	const [saved, other] = await Promise.all([
		search(account, 'people:searchContacts', name),
		search(account, 'otherContacts:search', name),
	]);
	const all = [
		...(saved.results ?? []).map((r) => toContact(r.person, 'contacts')),
		...(other.results ?? []).map((r) => toContact(r.person, 'other')),
	];
	return all.filter((c) => c.emails.length);
}
