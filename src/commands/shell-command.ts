import { createInterface } from 'node:readline';
// Direct file imports, not the cli barrel: cli/run-cli imports the commands.
import { commandSpecs } from '../cli/command-specs.ts';
import { runCli } from '../cli/run-cli.ts';
import { splitWords, stdin } from '../util/index.ts';

const names = commandSpecs.map((s) => s.name);
const complete = (line: string): [string[], string] => {
	const hits = names.filter((n) => n.startsWith(line.trim()));
	return [hits.length ? hits : names, line];
};

// gmail shell: type commands without "gmail" in front; Tab completes command
// names; "exit" or Ctrl-D leaves. Each line runs exactly like the CLI.
export async function shellCommand(): Promise<undefined> {
	stdin.allow(false);
	const rl = createInterface({
		input: process.stdin,
		output: process.stdout,
		completer: complete,
		prompt: 'gmail> ',
	});
	rl.prompt();
	for await (const line of rl) {
		const words = (() => {
			try {
				return splitWords(line);
			} catch (e) {
				console.error((e as Error).message);
				return [];
			}
		})();
		if (words[0] === 'exit' || words[0] === 'quit') break;
		if (words.length && !['shell', 'mcp'].includes(words[0] ?? ''))
			await runCli(words);
		rl.prompt();
	}
	rl.close();
	return undefined;
}
