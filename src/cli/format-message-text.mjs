const attachmentList = (list) =>
	list
		.map((a) => `${a.filename} (${a.attachmentId.slice(0, 12)}…)`)
		.join(', ');

// One message as readable lines, for --text output.
export function formatMessageText(m) {
	const lines = [
		`── ${m.account ?? ''}  ${m.date ?? ''}`,
		`From: ${m.from ?? ''}`,
		`To:   ${m.to ?? ''}`,
		m.cc ? `Cc:   ${m.cc}` : null,
		`Subj: ${m.subject ?? ''}`,
		`ids:  message ${m.id}  thread ${m.threadId}`,
	];
	if (m.error) lines.push(`Error: ${m.error}`);
	if (m.body !== undefined) lines.push('', m.body);
	else if (m.snippet) lines.push(`     ${m.snippet}`);
	if (m.attachments?.length)
		lines.push(`Attachments: ${attachmentList(m.attachments)}`);
	return lines.filter((l) => l !== null).join('\n');
}
