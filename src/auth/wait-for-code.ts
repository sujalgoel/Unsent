import type { Server } from 'node:http';

const TIMEOUT_MS = 10 * 60_000; // a fixed ceiling on how long sign-in may take

const page = (text: string): string => `<h2>${text}</h2>`;

// Wait for Google's redirect and return the authorization code from it.
export function waitForCode(
	server: Server,
	redirectUri: string,
): Promise<string> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => {
			reject(new Error('Sign-in timed out after 10 minutes.'));
		}, TIMEOUT_MS);
		server.on('request', (req, res) => {
			const url = new URL(req.url ?? '/', redirectUri);
			const code = url.searchParams.get('code');
			const error = url.searchParams.get('error');
			if (!code && !error) {
				res.end(); // a favicon or other stray request
				return;
			}
			res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
			res.end(
				page(
					error
						? `Not linked: ${error}`
						: 'Linked. You can close this tab.',
				),
			);
			clearTimeout(timer);
			if (code) resolve(code);
			else reject(new Error(`Google sign-in failed: ${error}`));
		});
	});
}
