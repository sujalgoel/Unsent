// Why a command may not run here, or undefined if it may.
// GMAIL_READ_ONLY=1 refuses every command that changes something;
// GMAIL_ALLOW=search,thread,... refuses every command not on the list.
export function readOnlyReason(
	command: string,
	changes: boolean,
	env: NodeJS.ProcessEnv = process.env,
): string | undefined {
	const allow = (env['GMAIL_ALLOW'] ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
	if (allow.length && !allow.includes(command))
		return `"${command}" is not in GMAIL_ALLOW (${allow.join(', ')}).`;
	const ro = env['GMAIL_READ_ONLY'];
	if (changes && ro && ro !== '0' && ro !== 'false')
		return `"${command}" changes your mail, and GMAIL_READ_ONLY is set.`;
	return undefined;
}
