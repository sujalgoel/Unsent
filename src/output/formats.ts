// The output formats every command can print in.
export const FORMATS = [
	'json',
	'text',
	'tsv',
	'csv',
	'ndjson',
	'yaml',
] as const;
export type Format = (typeof FORMATS)[number];
