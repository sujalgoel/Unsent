import { addressOf, headerValue } from '../mail/index.ts';
import type { Scanned } from './scan-messages.ts';

export interface SenderRow {
	sender: string; // address, or domain with --by domain
	name: string; // display name on their newest message
	messages: number;
	unread: number;
	share: number; // of the messages scanned
	latest: string; // newest Date header
	latestSubject: string;
}

const nameOf = (from: string): string =>
	from
		.replace(/<[^>]*>/, '')
		.replace(/"/g, '')
		.trim();

// Add one message to its sender's row (messages arrive newest first).
function count(
	rows: Map<string, SenderRow>,
	m: Scanned,
	byDomain: boolean,
): void {
	const from = headerValue(m, 'From');
	const addr = addressOf(from);
	const key = byDomain ? (addr.split('@')[1] ?? addr) : addr;
	let r = rows.get(key);
	if (!r) {
		r = {
			sender: key,
			name: nameOf(from),
			messages: 0,
			unread: 0,
			share: 0,
			latest: headerValue(m, 'Date'),
			latestSubject: headerValue(m, 'Subject'),
		};
		rows.set(key, r);
	}
	r.messages++;
	if (m.labelIds?.includes('UNREAD')) r.unread++;
}

// Senders ranked by how many of the scanned messages they sent.
export function rankSenders(
	msgs: readonly Scanned[],
	byDomain: boolean,
	top: number,
): SenderRow[] {
	const rows = new Map<string, SenderRow>();
	for (const m of msgs) count(rows, m, byDomain);
	const total = msgs.length || 1;
	return [...rows.values()]
		.map((r) => ({ ...r, share: +(r.messages / total).toFixed(3) }))
		.sort(
			(a, b) =>
				b.messages - a.messages || a.sender.localeCompare(b.sender),
		)
		.slice(0, top);
}
