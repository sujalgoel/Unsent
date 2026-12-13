// Split argv into the command, its positional arguments and --flags.
// "--name value" sets a string; a flag with no value after it is true.
export function parseArgs(argv) {
	const flags = {};
	const positional = [];
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		if (!arg.startsWith('--')) {
			positional.push(arg);
			continue;
		}
		const next = argv[i + 1];
		const hasValue = next !== undefined && !next.startsWith('--');
		flags[arg.slice(2)] = hasValue ? next : true;
		if (hasValue) i++;
	}
	const [command, ...args] = positional;
	return { command, args, flags };
}
