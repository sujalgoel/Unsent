import { createInterface } from 'node:readline';
import { stdin } from '../util/index.ts';
import { handleRequest } from './handle-request.ts';

const send = (msg: object): void => {
	process.stdout.write(`${JSON.stringify(msg)}\n`);
};

// Serve MCP over stdio (one JSON-RPC message per line) until stdin closes.
// Nothing else may write to stdout while this runs.
export async function runMcpServer(): Promise<void> {
	stdin.allow(false);
	const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
	for await (const line of rl) {
		if (!line.trim()) continue;
		let req: Parameters<typeof handleRequest>[0];
		try {
			req = JSON.parse(line) as typeof req;
		} catch {
			send({
				jsonrpc: '2.0',
				id: null,
				error: { code: -32700, message: 'Parse error' },
			});
			continue;
		}
		const res = await handleRequest(req);
		if (res) send(res);
	}
}
