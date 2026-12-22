import { flagText } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

// A time: a date (all day) or anything Date understands, as Calendar wants it.
function when(
	text: string,
	zone: string,
): { date: string } | { dateTime: string; timeZone: string } {
	if (DATE.test(text)) return { date: text };
	const d = new Date(text);
	if (Number.isNaN(d.getTime()))
		throw new Error(
			`--start/--end: "${text}" is not a date or time (try 2027-01-05 or "2027-01-05 14:30").`,
		);
	return { dateTime: d.toISOString(), timeZone: zone };
}

// The day after a date, for all-day events (Calendar's end date is exclusive).
const nextDay = (date: string) =>
	new Date(Date.parse(`${date}T00:00:00Z`) + 86_400_000)
		.toISOString()
		.slice(0, 10);

// unsent event-add flags → an event. No guests: adding them would email them.
export function eventBody(flags: Flags) {
	const title = flagText(flags.title);
	const start = flagText(flags.start);
	if (!title || !start)
		throw new Error(
			'Usage: unsent event-add <account> --title "..." --start 2027-01-05 [--end ...] [--location ..] [--description ..]',
		);
	if (flags.guest !== undefined || flags.attendee !== undefined)
		throw new Error(
			'Guests are not supported: inviting them would email them, and this tool never sends email.',
		);
	const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
	const begins = when(start, zone); // checks --start before anything uses it
	const end =
		flagText(flags.end) ??
		('date' in begins
			? nextDay(begins.date)
			: new Date(Date.parse(begins.dateTime) + 3_600_000).toISOString());
	const location = flagText(flags.location);
	const description = flagText(flags.description);
	return {
		summary: title,
		start: begins,
		end: when(end, zone),
		...(location ? { location } : {}),
		...(description ? { description } : {}),
	};
}
