import { cellText } from './cell-text.ts';

type Rec = Record<string, unknown>;

// RFC 4180 quoting: wrap in quotes when the cell has a comma, quote or newline.
const csvCell = (s: string): string =>
	/[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
// TSV can't hold tabs or newlines inside a cell, so they become spaces.
const tsvCell = (s: string): string => s.replace(/[\t\r\n]+/g, ' ');

// Rows as CSV or TSV, with a header line.
export function formatTable(
	rows: readonly Rec[],
	cols: readonly string[],
	kind: 'csv' | 'tsv',
): string {
	const cell = kind === 'csv' ? csvCell : tsvCell;
	const sep = kind === 'csv' ? ',' : '\t';
	const line = (vals: string[]) => vals.map(cell).join(sep);
	return [
		line([...cols]),
		...rows.map((r) => line(cols.map((c) => cellText(r[c])))),
	].join('\n');
}
