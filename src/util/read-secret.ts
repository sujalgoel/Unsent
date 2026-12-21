import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

const MAX_BYTES = 64 * 1024; // a fixed ceiling: no key is anywhere near this

// Piped stdin, up to MAX_BYTES.
async function piped(): Promise<string> {
	let text = '';
	for await (const chunk of process.stdin) {
		text += String(chunk);
		if (text.length > MAX_BYTES)
			throw new Error('That is far too long to be a key.');
	}
	return text.trim();
}

// A secret from the user: piped stdin when there is any, otherwise a prompt
// that doesn't echo what is typed. Never from the command line, where it
// would land in shell history and the process list.
export async function readSecret(prompt: string): Promise<string> {
	if (!process.stdin.isTTY) return piped();
	// readline echoes typing to its output: give it one that drops everything
	const silent = new Writable({
		write(_chunk, _enc, done) {
			done();
		},
	});
	const rl = createInterface({
		input: process.stdin,
		output: silent,
		terminal: true,
	});
	process.stderr.write(prompt);
	const answer = await new Promise<string>((resolve) => {
		rl.question('', resolve);
	});
	rl.close();
	process.stderr.write('\n');
	return answer.trim();
}
