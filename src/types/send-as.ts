// One "Send mail as" address of an account.
export interface SendAs {
	email: string;
	name: string;
	primary: boolean;
	isDefault: boolean;
	verified: boolean; // primary, or confirmed by Gmail ("accepted")
	signature: string; // HTML, '' when none
}
