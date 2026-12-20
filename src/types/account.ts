// A linked Gmail account as stored in ~/.config/gmail/accounts/<email>.json.
export interface Account {
	email: string;
	refresh_token?: string; // absent when the token is in the OS keychain
	store?: 'file' | 'keychain'; // where the refresh token lives (default file)
	scope?: 'modify' | 'readonly'; // what Google allowed (default modify)
	service?: { keyFile: string }; // Workspace service account acting as `email`
	extras?: string[]; // extra Google access granted at link time: contacts, calendar
}
