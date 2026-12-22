import { readFileSync } from 'node:fs';
import type { NamedFilter } from '../types/index.ts';
import { filtersXml } from './filters-xml.ts';

// A filters file: JSON from `unsent filters`, or Gmail's own XML export.
export function readFiltersFile(path: string): NamedFilter[] {
	const text = readFileSync(path, 'utf8');
	if (text.trimStart().startsWith('<')) return filtersXml.read(text);
	const data = JSON.parse(text) as unknown;
	const list = Array.isArray(data)
		? data
		: (data as { filters?: unknown }).filters;
	if (!Array.isArray(list))
		throw new Error(
			`${path}: expected a list of filters (the output of unsent filters).`,
		);
	return (list as Partial<NamedFilter>[]).map((f) => {
		if (!f.criteria || !f.action)
			throw new Error(
				`${path}: each filter needs "criteria" and "action".`,
			);
		return { criteria: f.criteria, action: f.action }; // ids from an export don't matter here
	});
}
