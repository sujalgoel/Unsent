import { logActivity, resolveAccount } from '../config/index.ts';
import { calendarApi } from '../calendar/index.ts';
import { flagText } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';

// unsent event-delete <account> <eventId> [--calendar id] [--dry-run]
// Deletes an event without emailing anyone.
export async function eventDeleteCommand(
	[accountName, id]: string[],
	flags: Flags,
) {
	if (!id) throw new Error('Usage: unsent event-delete <account> <eventId>');
	const account = resolveAccount(accountName);
	const calendar = flagText(flags.calendar) ?? 'primary';
	const event = await calendarApi.get(account, calendar, id);
	if (flags['dry-run'] === true)
		return { dryRun: true, account: account.email, wouldDelete: event };
	await calendarApi.remove(account, calendar, id);
	logActivity(`EVENT_DELETE ${account.email} ${id} ${JSON.stringify(event)}`);
	return { account: account.email, deleted: event };
}
