// A Gmail label as the API returns it.
export interface GmailLabel {
	id: string;
	name: string;
	type?: 'system' | 'user';
	messagesTotal?: number;
	messagesUnread?: number;
	threadsTotal?: number;
	threadsUnread?: number;
}
