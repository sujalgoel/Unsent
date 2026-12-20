import type { GmailLabel } from '../types/index.ts';

// Gmail's system labels and the notmuch tags people already use for them.
const SYSTEM: Record<string, string> = {
	INBOX: 'inbox',
	UNREAD: 'unread',
	STARRED: 'flagged',
	SENT: 'sent',
	DRAFT: 'draft',
	IMPORTANT: 'important',
	SPAM: 'spam',
	TRASH: 'deleted',
};

// Label ids ↔ notmuch tags. User labels become tags with the same name; Gmail's
// tabs (CATEGORY_*) and chat labels are left out. A tag no label matches is a
// notmuch-only tag (like "attachment") and is never sent to Gmail.
export class TagMap {
	private readonly toTag = new Map<string, string>();
	private readonly toLabel = new Map<string, string>();

	constructor(labels: GmailLabel[]) {
		for (const l of labels) {
			const tag =
				SYSTEM[l.id] ?? (l.type === 'user' ? l.name : undefined);
			if (!tag) continue;
			this.toTag.set(l.id, tag);
			this.toLabel.set(tag, l.id);
		}
	}

	tags(labelIds: string[]): string[] {
		return labelIds.flatMap((id) => this.toTag.get(id) ?? []).sort();
	}

	label(tag: string): string | undefined {
		return this.toLabel.get(tag);
	}

	// Only tags that stand for a Gmail label take part in syncing.
	synced(tags: string[]): string[] {
		return tags.filter((t) => this.toLabel.has(t)).sort();
	}
}
