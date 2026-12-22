// Optional extras, asked for only with `unsent link --with contacts,calendar`.
export const EXTRA_SCOPES: Record<string, string[]> = {
	contacts: [
		'https://www.googleapis.com/auth/contacts.readonly',
		'https://www.googleapis.com/auth/contacts.other.readonly',
	],
	calendar: [
		'https://www.googleapis.com/auth/calendar.events',
		'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
	],
};
