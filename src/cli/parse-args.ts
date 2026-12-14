import type { Flags } from '../types/index.ts';

// Split argv into the command, its positional arguments and --flags.
// "--name value" sets a string; a flag with no value after it is true.
export function parseArgs(argv: readonly string[]): {
	command: string | undefined;
	args: string[];
	flags: Flags;
} {
	const flags: Flags = {};
	const positional: string[] = [];
	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i] ?? '';
		if (!arg.startsWith('--')) {
			positional.push(arg);
			continue;
		}
		const next = argv[i + 1];
		const hasValue = next !== undefined && !next.startsWith('--');
		const name = arg.slice(2);
		const before = flags[name];
		if (hasValue && typeof before === 'string')
			flags[name] = [before, next];
		else if (hasValue && Array.isArray(before)) before.push(next);
		else flags[name] = hasValue ? next : true;
		if (hasValue) i++;
	}
	const [command, ...args] = positional;
	return { command, args, flags };
}
