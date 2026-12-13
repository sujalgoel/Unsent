import http from 'node:http';

// A local web server on a free port, for Google to redirect back to after
// sign-in. Returns the server and its redirect address.
export async function startLoopback() {
	const server = http.createServer();
	await new Promise((resolve, reject) => {
		server.once('error', reject);
		server.listen(0, '127.0.0.1', () => resolve(undefined));
	});
	const address = /** @type {import('node:net').AddressInfo} */ (
		server.address()
	);
	return { server, redirectUri: `http://127.0.0.1:${address.port}` };
}
