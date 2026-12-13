import { commandTable } from '../commands/index.mjs';
import { parseArgs } from './parse-args.mjs';
import { printOutput } from './print-output.mjs';
import { usageText } from './usage-text.mjs';

// Run one command and return the process exit code (0 ok, 1 error, 2 usage).
export async function runCli(argv) {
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
		printOutput(await handler(args, flags), Boolean(flags.text));
		return 0;
	} catch (e) {
		console.error(`gmail ${command}: ${e.message}`);
		return 1;
	}
}
