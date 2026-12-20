import { gmailRequest } from '../api/index.ts';
import { mapLimit } from '../util/index.ts';
import type { Account } from '../types/index.ts';
import type { SyncState } from './sync-state.ts';
import type { TagMap } from './tag-map.ts';

interface Push {
	id: string;
	add: string[];
	remove: string[];
}

// Tag changes made in notmuch since the last sync, as label changes.
export function localChanges(
	state: SyncState,
	now: Map<string, string[]>,
	map: TagMap,
): Push[] {
	const out: Push[] = [];
	for (const [id, e] of Object.entries(state.data.messages)) {
		const tags = now.get(e.mid);
		if (!tags) continue; // not in notmuch (yet): nothing to say
		const cur = map.synced(tags);
		const add = cur
			.filter((t) => !e.tags.includes(t))
			.flatMap((t) => map.label(t) ?? []);
		const remove = e.tags
			.filter((t) => !cur.includes(t))
			.flatMap((t) => map.label(t) ?? []);
		if (add.length || remove.length) out.push({ id, add, remove });
	}
	return out;
}

// Send them to Gmail.
export async function pushTags(
	account: Account,
	changes: Push[],
): Promise<void> {
	await mapLimit(changes, 8, (c) =>
		gmailRequest(account, `/messages/${c.id}/modify`, {
			method: 'POST',
			body: { addLabelIds: c.add, removeLabelIds: c.remove },
		}),
	);
}
