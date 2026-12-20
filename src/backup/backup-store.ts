import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { RawMessage } from './fetch-raw.ts';

export interface IndexEntry {
	threadId: string;
	labelIds: string[];
	internalDate: string;
	size: number;
	deleted?: boolean; // gone from Gmail since; the file is kept
}

export interface BackupState {
	account: string;
	query: string;
	historyId?: string;
	updated?: string;
}

// A backup folder: messages/<id>.eml, index.json (labels and dates by id) and
// state.json (account, query, and the history id to continue from).
export class BackupStore {
	readonly dir: string;
	readonly index: Record<string, IndexEntry>;
	state: BackupState;

	constructor(dir: string, account: string, query: string) {
		this.dir = dir;
		mkdirSync(join(dir, 'messages'), { recursive: true, mode: 0o700 });
		this.index =
			(this.read('index.json') as
				Record<string, IndexEntry> | undefined) ?? {};
		this.state = (this.read('state.json') as BackupState | undefined) ?? {
			account,
			query,
		};
		if (this.state.account !== account)
			throw new Error(
				`${dir} is a backup of ${this.state.account}, not ${account}.`,
			);
		if (this.state.query !== query)
			throw new Error(
				`${dir} is a backup of the search "${this.state.query}". Use another folder for "${query}".`,
			);
	}

	private read(file: string): unknown {
		const p = join(this.dir, file);
		return existsSync(p)
			? (JSON.parse(readFileSync(p, 'utf8')) as unknown)
			: undefined;
	}

	has(id: string): boolean {
		return Boolean(this.index[id]) && existsSync(this.emlPath(id));
	}

	emlPath(id: string): string {
		return join(this.dir, 'messages', `${id}.eml`);
	}

	add(m: RawMessage): void {
		writeFileSync(this.emlPath(m.id), m.eml, { mode: 0o600 });
		this.index[m.id] = {
			threadId: m.threadId,
			labelIds: m.labelIds,
			internalDate: m.internalDate,
			size: m.eml.length,
		};
	}

	// Written after every batch, so an interrupted backup picks up where it stopped.
	save(): void {
		writeFileSync(join(this.dir, 'index.json'), JSON.stringify(this.index));
		writeFileSync(
			join(this.dir, 'state.json'),
			JSON.stringify(
				{ ...this.state, updated: new Date().toISOString() },
				null,
				1,
			),
		);
	}
}
