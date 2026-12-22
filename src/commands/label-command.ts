import { flagList } from '../flags/index.ts';
import { findLabel, listLabels, runChange } from '../organize/index.ts';
import type { Flags } from '../types/index.ts';

// unsent label <account> <id...> | - | --query "<search>" --add "Name" --remove "Name"
//   [--threads] [--dry-run]. Labels by name or id; repeat --add/--remove for more.
export function labelCommand(args: string[], flags: Flags) {
	const add = flagList(flags.add);
	const remove = flagList(flags.remove);
	if (!add.length && !remove.length)
		throw new Error(
			'Say what to change: --add "Label" and/or --remove "Label".',
		);
	return runChange('label', args, flags, async (account) => {
		const labels = await listLabels(account);
		return {
			add: add.map((n) => findLabel(labels, n).id),
			remove: remove.map((n) => findLabel(labels, n).id),
		};
	});
}
