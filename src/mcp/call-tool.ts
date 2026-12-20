// Direct file imports, not the barrels: cli/run-cli imports the commands.
import { commandSpecs } from '../cli/command-specs.ts';
import { commandTable } from '../commands/command-table.ts';
import type { Flags } from '../types/index.ts';
import { mcpFlag } from './mcp-flag.ts';
import { readOnlyReason } from '../config/read-only-reason.ts';

// Commands an agent may not run: they need a person (browser sign-in), give
// up a login, or are about the CLI itself.
export const MCP_HIDDEN = new Set([
	'link',
	'unlink',
	'mcp',
	'shell',
	'completion',
	'link-service',
	'token-store',
	'setup',
]);

// Run one tool call through the same handler the CLI uses.
export async function callTool(
	name: string,
	input: Record<string, unknown>,
): Promise<unknown> {
	const cmd = name.replace(/_/g, '-');
	const spec = commandSpecs.find((s) => s.name === cmd);
	const handler = commandTable[cmd];
	if (!spec || !handler || MCP_HIDDEN.has(cmd))
		throw new Error(`Unknown tool ${name}`);
	const refused = readOnlyReason(cmd, spec.changes);
	if (refused) throw new Error(refused);
	const args = Array.isArray(input['args']) ? input['args'].map(String) : [];
	const flags: Flags = {};
	for (const f of spec.flags.filter(mcpFlag)) {
		const v = input[f.name];
		if (v === true) flags[f.name] = true;
		else if (Array.isArray(v)) flags[f.name] = v.map(String);
		else if (typeof v === 'string' || typeof v === 'number')
			flags[f.name] = String(v);
	}
	const result: unknown = await handler(args, flags);
	return result;
}
