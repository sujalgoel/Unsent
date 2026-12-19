import { gmailRequest } from '../api/index.ts';
import {
	extractContent,
	headerValue,
	summarizeMessage,
	trimBody,
} from '../mail/index.ts';
import type {
	Account,
	GmailMessage,
	MessageSummary,
	SearchOptions,
} from '../types/index.ts';

const BASE = ['From', 'To', 'Cc', 'Subject', 'Date'];

// One search result: the summary, plus extra headers and the text if asked for.
export async function readSummary(
	account: Account,
	id: string,
	opt: SearchOptions,
): Promise<MessageSummary> {
	const headers = [...BASE, ...opt.headers];
	const query: Record<string, string | string[]> = opt.body
		? { format: 'full' }
		: { format: 'metadata', metadataHeaders: headers };
	const m = await gmailRequest<GmailMessage>(account, `/messages/${id}`, {
		query,
	});
	const row = summarizeMessage(account, m);
	if (opt.headers.length)
		row.headers = Object.fromEntries(
			opt.headers.map((h) => [h, headerValue(m, h)]),
		);
	if (opt.body)
		row.body = trimBody(extractContent(m.payload).body, opt.maxBody);
	return row;
}
