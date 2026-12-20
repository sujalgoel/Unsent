import { commandTable } from '../commands/index.ts';
import { renderOptionsFromFlags, renderOutput } from '../output/index.ts';
import { exitCodeFor } from './exit-code-for.ts';
import { exitCodes } from './exit-codes.ts';
import { parseArgs } from './parse-args.ts';
import { usageText } from './usage-text.ts';
import { commandSpecs } from './command-specs.ts';
import { readOnlyReason } from '../config/read-only-reason.ts';

// Run one command, print its result, and return the exit code (see exit-codes.ts).
export async function runCli(argv: readonly string[]): Promise<number> {
	const { command, args, flags } = parseArgs(argv);
	if (!command) {
		console.error(usageText);
		return exitCodes.ok;
	}
	const handler = commandTable[command];
	if (!handler) {
		console.error(`Unknown command "${command}".\n\n${usageText}`);
		return exitCodes.usage;
	}
	const changes = commandSpecs.find((s) => s.name === command)?.changes;
	const refused = readOnlyReason(command, changes ?? false);
	if (refused) {
		console.error(`gmail ${command}: ${refused}`);
		return exitCodes.refused;
	}
	try {
		const opt = renderOptionsFromFlags(flags);
		const result: unknown = await handler(args, flags);
		if (result !== undefined) console.log(renderOutput(result, opt));
		return exitCodes.ok;
	} catch (e) {
		console.error(`gmail ${command}: ${(e as Error).message}`);
		return exitCodeFor(e);
	}
}
