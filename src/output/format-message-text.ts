import type { AttachmentInfo } from '../types/index.ts';

// Any message-like result row: a summary, a full message or a search error.
interface MessageRow {
	account?: string;
	date?: string;
	from?: string;
	to?: string;
	cc?: string | undefined;
	subject?: string;
	id?: string;
	threadId?: string;
	snippet?: string | undefined;
	body?: string;
	attachments?: AttachmentInfo[];
	error?: string;
}

const attachmentList = (list: AttachmentInfo[]): string =>
	list
		.map((a) => `${a.filename} (${a.attachmentId.slice(0, 12)}…)`)
		.join(', ');

function headerLines(m: MessageRow): string[] {
	return [
		`── ${m.account ?? ''}  ${m.date ?? ''}`,
		`From: ${m.from ?? ''}`,
		`To:   ${m.to ?? ''}`,
		...(m.cc ? [`Cc:   ${m.cc}`] : []),
		`Subj: ${m.subject ?? ''}`,
		`ids:  message ${m.id ?? ''}  thread ${m.threadId ?? ''}`,
	];
}

function contentLines(m: MessageRow): string[] {
	const lines: string[] = [];
	if (m.error) lines.push(`Error: ${m.error}`);
	if (m.body !== undefined) lines.push('', m.body);
	else if (m.snippet) lines.push(`     ${m.snippet}`);
	if (m.attachments?.length)
		lines.push(`Attachments: ${attachmentList(m.attachments)}`);
	return lines;
}

// One message as readable lines, for --text output.
export function formatMessageText(m: MessageRow): string {
	return [...headerLines(m), ...contentLines(m)].join('\n');
}
