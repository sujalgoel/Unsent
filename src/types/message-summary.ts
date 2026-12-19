// One message as shown in search results.
export interface MessageSummary {
	account: string;
	id: string;
	threadId: string;
	date: string;
	from: string;
	to: string;
	cc: string | undefined;
	subject: string;
	snippet: string | undefined;
	labels: string[] | undefined;
	link: string; // opens the thread in Gmail, in this account
	headers?: Record<string, string>; // extra headers asked for with --headers
	body?: string; // the text, when asked for with --body
}
