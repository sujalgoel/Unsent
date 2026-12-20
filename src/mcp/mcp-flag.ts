import type { FlagSpec } from '../types/index.ts';

// Flags an MCP tool doesn't offer: --stream writes lines straight to stdout,
// which is where the JSON-RPC replies go.
const CLI_ONLY = new Set(['stream']);

export const mcpFlag = (f: FlagSpec): boolean => !CLI_ONLY.has(f.name);
