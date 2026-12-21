// Commands an agent may not run: they need a person (browser sign-in), give
// up a login, handle a secret, or are about the CLI itself.
export const MCP_HIDDEN = new Set([
	'link',
	'unlink',
	'mcp',
	'shell',
	'completion',
	'token-store',
	'anthropic-key',
	'setup',
]);
