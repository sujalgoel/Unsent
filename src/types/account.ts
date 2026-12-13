// A linked Gmail account as stored in ~/.config/gmail/accounts/<email>.json.
export interface Account {
	email: string;
	refresh_token: string;
}
