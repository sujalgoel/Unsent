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
}
