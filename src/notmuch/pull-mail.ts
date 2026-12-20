import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gmailRequest } from '../api/index.ts';
import { fetchRaw } from '../backup/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account } from '../types/index.ts';
import type { SyncState } from './sync-state.ts';

const midOf = (eml: Buffer) =>
	/^message-id:\s*<([^>\r\n]+)>/im.exec(
		eml.subarray(0, 64 * 1024).toString('utf8'),
	)?.[1];

// Download messages the maildir doesn't have yet (into cur/, named by Gmail
// id) and read the current labels of the rest. Returns labels by Gmail id.
export async function pullMail(
	account: Account,
	maildir: string,
	ids: string[],
	state: SyncState,
): Promise<Map<string, string[]>> {
	const labels = new Map<string, string[]>();
	const fresh = ids.filter((id) => !state.data.messages[id]);
	for (let i = 0; i < fresh.length; i += 50) {
		for (const m of await mapLimit(fresh.slice(i, i + 50), 8, (id) =>
			fetchRaw(account, id),
		)) {
			writeFileSync(join(maildir, 'cur', `${m.id}:2,`), m.eml);
			state.data.messages[m.id] = { mid: midOf(m.eml) ?? '', tags: [] };
			labels.set(m.id, m.labelIds);
		}
		state.save();
	}
	const known = ids.filter((id) => !labels.has(id));
	for (const m of await mapLimit(known, 8, (id) =>
		gmailRequest<{ id: string; labelIds?: string[] }>(
			account,
			`/messages/${id}`,
			{ query: { format: 'minimal' } },
		),
	))
		labels.set(m.id, m.labelIds ?? []);
	return labels;
}
