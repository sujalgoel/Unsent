// What each organizing command does, as label changes. Trash and untrash have
// their own Gmail calls, so they are marked separately.
export const actions = {
	archive: { add: [], remove: ['INBOX'] },
	unarchive: { add: ['INBOX'], remove: [] },
	'mark-read': { add: [], remove: ['UNREAD'] },
	'mark-unread': { add: ['UNREAD'], remove: [] },
	star: { add: ['STARRED'], remove: [] },
	unstar: { add: [], remove: ['STARRED'] },
	important: { add: ['IMPORTANT'], remove: [] },
	unimportant: { add: [], remove: ['IMPORTANT'] },
	spam: { add: ['SPAM'], remove: ['INBOX'] },
	unspam: { add: ['INBOX'], remove: ['SPAM'] },
	trash: 'trash',
	untrash: 'untrash',
} as const satisfies Record<
	string,
	{ add: readonly string[]; remove: readonly string[] } | 'trash' | 'untrash'
>;

export type ActionName = keyof typeof actions;
