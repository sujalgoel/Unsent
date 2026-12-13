import http from 'node:http';
import type { AddressInfo } from 'node:net';

// A local web server on a free port, for Google to redirect back to after
// sign-in. Returns the server and its redirect address.
export async function startLoopback(): Promise<{
	server: http.Server;
	redirectUri: string;
}> {
	const server = http.createServer();
	await new Promise<void>((resolve, reject) => {
		server.once('error', reject);
		server.listen(0, '127.0.0.1', () => {
			resolve();
		});
	});
	const { port } = server.address() as AddressInfo;
	return { server, redirectUri: `http://127.0.0.1:${port}` };
}
