import { googleRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';

const CAL = 'https://www.googleapis.com/calendar/v3';
const enc = encodeURIComponent;

interface ApiEvent {
	id: string;
	summary?: string;
	location?: string;
	htmlLink?: string;
	start?: { dateTime?: string; date?: string };
	end?: { dateTime?: string; date?: string };
	attendees?: unknown[];
}

const time = (t: ApiEvent['start']) => t?.dateTime ?? t?.date ?? '';

const toEvent = (e: ApiEvent) => ({
	id: e.id,
	title: e.summary ?? '',
	start: time(e.start),
	end: time(e.end),
	location: e.location ?? '',
	guests: e.attendees?.length ?? 0,
	link: e.htmlLink ?? '',
});

// Calendars, events, adding and deleting events. Changes always use
// sendUpdates=none and never add guests: nothing goes out by email.
export const calendarApi = {
	async calendars(account: Account) {
		const r = await googleRequest<{
			items?: {
				id: string;
				summary: string;
				primary?: boolean;
				accessRole: string;
			}[];
		}>(account, `${CAL}/users/me/calendarList`);
		return (r.items ?? []).map((c) => ({
			id: c.id,
			name: c.summary,
			primary: Boolean(c.primary),
			access: c.accessRole,
		}));
	},
	async events(
		account: Account,
		calendar: string,
		from: Date,
		to: Date,
		q?: string,
	) {
		const p = new URLSearchParams({
			timeMin: from.toISOString(),
			timeMax: to.toISOString(),
			singleEvents: 'true',
			orderBy: 'startTime',
			maxResults: '250',
			...(q ? { q } : {}),
		});
		const r = await googleRequest<{ items?: ApiEvent[] }>(
			account,
			`${CAL}/calendars/${enc(calendar)}/events?${p}`,
		);
		return (r.items ?? []).map(toEvent);
	},
	async add(account: Account, calendar: string, body: object) {
		return toEvent(
			await googleRequest<ApiEvent>(
				account,
				`${CAL}/calendars/${enc(calendar)}/events?sendUpdates=none`,
				{ method: 'POST', body },
			),
		);
	},
	async get(account: Account, calendar: string, id: string) {
		return toEvent(
			await googleRequest<ApiEvent>(
				account,
				`${CAL}/calendars/${enc(calendar)}/events/${enc(id)}`,
			),
		);
	},
	async remove(account: Account, calendar: string, id: string) {
		await googleRequest(
			account,
			`${CAL}/calendars/${enc(calendar)}/events/${enc(id)}?sendUpdates=none`,
			{ method: 'DELETE' },
		);
	},
};
