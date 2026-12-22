import { resolveAccount } from '../config/index.ts';
import { calendarApi } from '../calendar/index.ts';
import { flagText } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';

// unsent events <account> [--days 7] [--query text] [--calendar id]: upcoming events.
export async function eventsCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const calendar = flagText(flags.calendar) ?? 'primary';
	const days = Math.min(Number(flagText(flags.days) ?? 7) || 7, 366);
	const from = new Date();
	const to = new Date(from.getTime() + days * 86_400_000);
	const events = await calendarApi.events(
		account,
		calendar,
		from,
		to,
		flagText(flags.query),
	);
	return { account: account.email, calendar, days, events };
}
