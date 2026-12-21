import { formatTable } from './format-table.ts';
import { formatText } from './format-text.ts';
import { formatYaml } from './format-yaml.ts';
import { pickFields } from './pick-fields.ts';
import { columnsOf } from './columns-of.ts';
import { safeOutput } from './safe-output.ts';
import { toRows } from './to-rows.ts';

import type { Format } from './formats.ts';

export interface RenderOptions {
	format: Format;
	fields: string[]; // keep only these (dotted paths allowed)
	safe: boolean; // strip hidden characters, mark email text as untrusted
}

type Rec = Record<string, unknown>;
// Each format gets the whole value and the picked rows; it uses what it needs.
const formatters: Record<
	Format,
	(value: unknown, rows: Rec[], fields: string[]) => string
> = {
	json: (v) => JSON.stringify(v, null, 1),
	text: (v) => formatText(v),
	yaml: (v) => formatYaml(v),
	ndjson: (_v, rows) => rows.map((r) => JSON.stringify(r)).join('\n'),
	tsv: (_v, rows, f) => formatTable(rows, columnsOf(rows, f), 'tsv'),
	csv: (_v, rows, f) => formatTable(rows, columnsOf(rows, f), 'csv'),
};

// A command's result as the text to print, in the chosen format. With
// --fields, every format prints just those fields of each row.
export function renderOutput(result: unknown, opt: RenderOptions): string {
	const value = opt.safe ? safeOutput(result) : result;
	const rows = toRows(value);
	const picked = opt.fields.length ? pickFields(rows, opt.fields) : rows;
	return formatters[opt.format](
		opt.fields.length ? picked : value,
		picked,
		opt.fields,
	);
}
