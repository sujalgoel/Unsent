import { createInterface } from 'node:readline';
import { codeFromRedirect } from './code-from-redirect.ts';

// For signing in from another device: wait for the address of the page Google
// sent the browser to (it won't load there) to be pasted, and take the code.
export async function readPastedCode(state: string): Promise<string> {
	const rl = createInterface({
		input: process.stdin,
		output: process.stderr,
	});
	try {
		const line = await new Promise<string>((resolve) => {
			rl.question(
				'Paste the address of the page that failed to load: ',
				resolve,
			);
		});
		return codeFromRedirect(line, state);
	} finally {
		rl.close();
	}
}
