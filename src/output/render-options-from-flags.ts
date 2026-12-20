import { flagText } from '../flags/index.ts';
import type { Flags } from '../types/index.ts';
import { FORMATS, type Format } from './formats.ts';
import type { RenderOptions } from './render-output.ts';

// --format json|text|tsv|csv|ndjson|yaml (--text is short for --format text),
// --fields a,b.c, --safe
export function renderOptionsFromFlags(flags: Flags): RenderOptions {
	const asked =
		flagText(flags.format) ?? (flags.text === true ? 'text' : 'json');
	if (!(FORMATS as readonly string[]).includes(asked))
		throw new Error(`--format must be one of: ${FORMATS.join(', ')}`);
	const fields = (flagText(flags.fields) ?? '')
		.split(',')
		.map((f) => f.trim())
		.filter(Boolean);
	return { format: asked as Format, fields, safe: flags.safe === true };
}
