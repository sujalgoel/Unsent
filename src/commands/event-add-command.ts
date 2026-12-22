import { logActivity, resolveAccount } from '../config/index.ts';
import { calendarApi, eventBody } from '../calendar/index.ts';
import { flagText } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';

// unsent event-add <account> --title ".." --start .. [--end ..] [--location ..] [--dry-run]
// Adds an event on your own calendar. No guests, no emails.
export async function eventAddCommand([accountName]: string[], flags: Flags) {
	const body = eventBody(flags);
	const account = resolveAccount(accountName);
	const calendar = flagText(flags.calendar) ?? 'primary';
	if (flags['dry-run'] === true)
		return {
			dryRun: true,
			account: account.email,
			calendar,
			wouldAdd: body,
		};
	const event = await calendarApi.add(account, calendar, body);
	logActivity(
		`EVENT_ADD ${account.email} ${event.id} ${JSON.stringify(body)}`,
	);
	return { account: account.email, added: event };
}
