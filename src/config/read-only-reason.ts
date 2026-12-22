import { envSetting } from './env-setting.ts';

// Why a command may not run here, or undefined if it may.
// UNSENT_READ_ONLY=1 refuses every command that changes something;
// UNSENT_ALLOW=search,thread,... refuses every command not on the list.
export function readOnlyReason(
	command: string,
	changes: boolean,
	env: NodeJS.ProcessEnv = process.env,
): string | undefined {
	const allow = (envSetting('ALLOW', env) ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
	if (allow.length && !allow.includes(command))
		return `"${command}" is not in UNSENT_ALLOW (${allow.join(', ')}).`;
	const ro = envSetting('READ_ONLY', env);
	if (changes && ro && ro !== '0' && ro !== 'false')
		return `"${command}" changes your mail, and UNSENT_READ_ONLY is set.`;
	return undefined;
}
