// A setting from the environment: UNSENT_<name>, or the older GMAIL_<name>
// so setups from before the rename keep working. Empty counts as unset.
export function envSetting(
	name: string,
	env: NodeJS.ProcessEnv = process.env,
): string | undefined {
	return env[`UNSENT_${name}`] || env[`GMAIL_${name}`] || undefined;
}
