import type { SyncState } from './sync-state.ts';
import type { TagMap } from './tag-map.ts';

export interface Push {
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
