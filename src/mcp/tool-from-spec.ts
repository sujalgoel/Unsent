import type { CommandSpec, FlagSpec } from '../types/index.ts';
import { mcpFlag } from './mcp-flag.ts';

const DESTRUCTIVE = new Set([
	'trash',
	'spam',
	'delete-draft',
	'label-delete',
	'archive',
]);

function flagSchema(f: FlagSpec): Record<string, unknown> {
	if (!f.value) return { type: 'boolean', description: f.help };
	if (f.repeat)
		return {
			type: 'array',
			items: { type: 'string' },
			description: f.help,
		};
	return { type: 'string', description: f.help };
}

// One CLI command as an MCP tool: positional arguments in `args`, each flag as
// its own property. Read-only commands are marked so clients can trust them.
export function toolFromSpec(s: CommandSpec) {
	const properties: Record<string, unknown> = {
		args: {
			type: 'array',
			items: { type: 'string' },
			description: s.args.length
				? `Positional arguments, in order: ${s.args.join(', ')}`
				: 'No positional arguments',
		},
	};
	for (const f of s.flags.filter(mcpFlag)) properties[f.name] = flagSchema(f);
	return {
		name: s.name.replace(/-/g, '_'),
		description: `${s.summary}. Never sends email.`,
		inputSchema: {
			type: 'object',
			properties,
			additionalProperties: false,
		},
		annotations: {
			readOnlyHint: !s.changes,
			destructiveHint: DESTRUCTIVE.has(s.name),
			openWorldHint: false,
		},
	};
}
