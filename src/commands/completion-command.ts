// Direct file imports, not the cli barrel: cli/run-cli imports the commands.
import { commandSpecs } from '../cli/command-specs.ts';
import { flagGroups } from '../cli/flag-groups.ts';
import { bashScript, fishScript, zshScript } from '../completion/index.ts';

const scripts = { zsh: zshScript, bash: bashScript, fish: fishScript };

// unsent completion zsh|bash|fish: print a completion script to install.
// Printed directly (not as JSON), so it can be redirected straight into a file.
export function completionCommand([shell]: string[]): undefined {
	const make = scripts[shell as keyof typeof scripts] as
		(typeof scripts)['zsh'] | undefined;
	if (!make) throw new Error('Usage: unsent completion zsh|bash|fish');
	process.stdout.write(make(commandSpecs, flagGroups['output'] ?? []));
	return undefined;
}
