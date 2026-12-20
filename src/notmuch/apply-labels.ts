import type { Notmuch } from './notmuch-cli.ts';
import type { SyncState } from './sync-state.ts';
import type { TagMap } from './tag-map.ts';

// Make each message's notmuch tags match its Gmail labels (notmuch-only tags
// like "attachment" are left alone), and remember them as synced.
export function applyLabels(
	nm: Notmuch,
	state: SyncState,
	labels: Map<string, string[]>,
	map: TagMap,
): number {
	const now = nm.tags();
	const ops = new Map<string, string[]>();
	for (const [id, labelIds] of labels) {
		const e = state.data.messages[id];
		if (!e?.mid) continue; // no Message-ID: notmuch can't be told which one
		const want = map.tags(labelIds);
		const have = map.synced(now.get(e.mid) ?? []);
		ops.set(e.mid, [
			...want.filter((t) => !have.includes(t)).map((t) => `+${t}`),
			...have.filter((t) => !want.includes(t)).map((t) => `-${t}`),
		]);
		e.tags = want;
	}
	nm.tag(ops);
	return [...ops.values()].filter((o) => o.length).length;
}
