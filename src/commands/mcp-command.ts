import { runMcpServer } from '../mcp/index.ts';

// unsent mcp: run as an MCP server on stdio, every command a tool, no send.
export async function mcpCommand(): Promise<undefined> {
	await runMcpServer();
	return undefined;
}
