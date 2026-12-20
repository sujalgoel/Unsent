// One flag of a command, for the schema, shell completion and the MCP server.
export interface FlagSpec {
	name: string; // without the leading --
	value?: string; // what it takes ("n", "file", "name"); absent for on/off flags
	repeat?: boolean; // can be given more than once
	help: string;
}

// One command: what it's for, its positional arguments and its flags.
export interface CommandSpec {
	name: string;
	summary: string;
	args: string[]; // e.g. ["account", "messageId", "...ids"]
	flags: FlagSpec[];
	changes: boolean; // true when it changes something in Gmail or on disk
}
