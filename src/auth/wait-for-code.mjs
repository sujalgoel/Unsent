const TIMEOUT_MS = 10 * 60_000; // a fixed ceiling on how long sign-in may take

const page = (text) => `<h2>${text}</h2>`;

// Wait for Google's redirect and return the authorization code from it.
export function waitForCode(server, redirectUri) {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(
			() => reject(new Error('Sign-in timed out after 10 minutes.')),
			TIMEOUT_MS,
		);
		server.on('request', (req, res) => {
			const url = new URL(req.url, redirectUri);
			const code = url.searchParams.get('code');
			const error = url.searchParams.get('error');
			if (!code && !error) return res.end();
			res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
			res.end(
				page(
					error
						? `Not linked: ${error}`
						: 'Linked. You can close this tab.',
				),
			);
			clearTimeout(timer);
			if (error) reject(new Error(`Google sign-in failed: ${error}`));
			else resolve(code);
		});
	});
}
