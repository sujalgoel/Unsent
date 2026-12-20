import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

interface Entry {
	mid: string; // Message-ID without brackets: how notmuch finds it
	tags: string[]; // the synced tags after the last run
}

interface State {
	account: string;
	query: string;
	messages: Record<string, Entry>; // by Gmail message id
}

// <maildir>/.gmail-sync.json: what each message's tags were at the last sync,
// so a change on either side can be told apart from no change.
export class SyncState {
	private readonly file: string;
	readonly data: State;

	constructor(maildir: string, account: string, query: string) {
		this.file = join(maildir, '.gmail-sync.json');
		this.data = existsSync(this.file)
			? (JSON.parse(readFileSync(this.file, 'utf8')) as State)
			: { account, query, messages: {} };
		if (this.data.account !== account)
			throw new Error(
				`${maildir} syncs ${this.data.account}, not ${account}.`,
			);
		if (this.data.query !== query)
			throw new Error(
				`${maildir} syncs the search "${this.data.query}". Use another folder for "${query}".`,
			);
	}

	save(): void {
		writeFileSync(this.file, JSON.stringify(this.data));
	}
}
