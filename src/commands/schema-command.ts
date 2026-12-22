// Direct file imports, not the cli barrel: cli/run-cli imports the commands.
import { commandSpecs } from '../cli/command-specs.ts';
import { exitCodes } from '../cli/exit-codes.ts';
import { flagGroups } from '../cli/flag-groups.ts';
import { FORMATS } from '../output/index.ts';

// unsent schema: every command, its arguments and flags, the output formats and
// the exit codes, as JSON, for scripts and agents to read.
export function schemaCommand() {
	return {
		name: 'unsent',
		sends: false,
		globalFlags: flagGroups['output'],
		formats: FORMATS,
		exitCodes,
		env: {
			UNSENT_ACCOUNT: 'default account when none is named',
			UNSENT_CONFIG_DIR:
				'where logins are kept (default ~/.config/gmail)',
		},
		commands: commandSpecs,
	};
}
