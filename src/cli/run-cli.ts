import { commandTable } from '../commands/index.ts';
import { parseArgs } from './parse-args.ts';
import { printOutput } from './print-output.ts';
import { usageText } from './usage-text.ts';

// Run one command and return the process exit code (0 ok, 1 error, 2 usage).
export async function runCli(argv: readonly string[]): Promise<number> {
	const { command, args, flags } = parseArgs(argv);
	if (!command) {
		console.error(usageText);
		return 0;
	}
	const handler = commandTable[command];
	if (!handler) {
		console.error(`Unknown command "${command}".\n\n${usageText}`);
		return 2;
	}
	try {
		printOutput(await handler(args, flags), flags.text === true);
		return 0;
	} catch (e) {
		console.error(`gmail ${command}: ${(e as Error).message}`);
		return 1;
	}
}
