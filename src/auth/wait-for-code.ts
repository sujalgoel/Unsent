import type { Server } from 'node:http';
import { codeFromRedirect } from './code-from-redirect.ts';

const TIMEOUT_MS = 10 * 60_000; // a fixed ceiling on how long sign-in may take

// The message can carry text from the address (Google's error), so escape it.
const page = (text: string): string =>
	`<h2>${text.replace(/[<>&"']/g, (c) => `&#${String(c.charCodeAt(0))};`)}</h2>`;

// Wait for Google's redirect to the local server and return the code from it.
export function waitForCode(
	server: Server,
	redirectUri: string,
	state: string,
): Promise<string> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => {
			reject(new Error('Sign-in timed out after 10 minutes.'));
		}, TIMEOUT_MS);
		server.on('request', (req, res) => {
			const url = new URL(req.url ?? '/', redirectUri);
			const p = url.searchParams;
			// a favicon or other stray request
			if (!p.has('code') && !p.has('error')) {
				res.end();
				return;
			}
			clearTimeout(timer);
			try {
				const code = codeFromRedirect(url.href, state);
				res.end(page('Linked. You can close this tab.'));
				resolve(code);
			} catch (e) {
				const err = e instanceof Error ? e : new Error(String(e));
				res.end(page(`Not linked: ${err.message}`));
				reject(err);
			}
		});
	});
}
