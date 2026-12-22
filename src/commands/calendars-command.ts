import { resolveAccount } from '../config/index.ts';
import { calendarApi } from '../calendar/index.ts';

// unsent calendars <account>: the calendars you can see. Needs --with calendar.
export async function calendarsCommand([accountName]: string[]) {
	const account = resolveAccount(accountName);
	return {
		account: account.email,
		calendars: await calendarApi.calendars(account),
	};
}
