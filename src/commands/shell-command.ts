import { createInterface } from 'node:readline';
// Direct file imports, not the cli barrel: cli/run-cli imports the commands.
import { commandSpecs } from '../cli/command-specs.ts';
import { runCli } from '../cli/run-cli.ts';
import { didYouMean, splitWords, stdin } from '../util/index.ts';

const names = commandSpecs.map((s) => s.name);
const complete = (line: string): [string[], string] => {
	const hits = names.filter((n) => n.startsWith(line.trim()));
	return [hits.length ? hits : names, line];
};

// One typed line. A typo gets one short line (the CLI would print the whole
// help); "help" prints it on purpose. shell and mcp can't run inside a shell.
async function runLine(words: string[]): Promise<void> {
	const [cmd = ''] = words;
	if (!cmd) return;
	if (cmd === 'help') {
		await runCli([]);
		return;
	}
	if (cmd === 'shell' || cmd === 'mcp') {
		console.error(
			`"${cmd}" can't run inside the shell; run "unsent ${cmd}" on its own.`,
		);
		return;
	}
	if (!names.includes(cmd)) {
		console.error(
			`Unknown command "${cmd}".${didYouMean(cmd, names)} Type "help" for all of them.`,
		);
		return;
	}
	await runCli(words);
}

// unsent shell: type commands without "unsent" in front; Tab completes command
// names; "help" lists them; "exit" or Ctrl-D leaves. Each line runs like the CLI.
export async function shellCommand(): Promise<undefined> {
	stdin.allow(false);
	const rl = createInterface({
		input: process.stdin,
		output: process.stdout,
		completer: complete,
		prompt: 'unsent> ',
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
		await runLine(words);
		rl.prompt();
	}
	rl.close();
	return undefined;
}
