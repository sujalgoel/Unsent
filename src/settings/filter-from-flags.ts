import { flagList, flagText } from '../flags/index.ts';
import type { Flags, NamedFilter } from '../types/index.ts';

// Shortcut flags and the Gmail label each adds (+) or removes (-).
const SWITCHES: [string, '+' | '-', string][] = [
	['archive', '-', 'INBOX'],
	['mark-read', '-', 'UNREAD'],
	['star', '+', 'STARRED'],
	['trash', '+', 'TRASH'],
	['important', '+', 'IMPORTANT'],
	['never-important', '-', 'IMPORTANT'],
	['never-spam', '-', 'SPAM'],
];

function criteriaFrom(flags: Flags): NamedFilter['criteria'] {
	const t = (k: string) => flagText(flags[k]);
	const size = t('larger') ?? t('smaller');
	return Object.fromEntries(
		Object.entries({
			from: t('from'),
			to: t('to'),
			subject: t('subject'),
			query: t('query'),
			negatedQuery: t('not'),
			hasAttachment: flags['has-attachment'] === true ? true : undefined,
			size: size ? Number(size) : undefined,
			sizeComparison: t('larger')
				? 'larger'
				: t('smaller')
					? 'smaller'
					: undefined,
		}).filter(([, v]) => v !== undefined),
	);
}

// unsent filter-create flags → a filter. Forwarding is refused: it would make
// Gmail send mail by itself, and this tool never sends.
export function filterFromFlags(flags: Flags): NamedFilter {
	if (flags.forward !== undefined)
		throw new Error(
			'Filters that forward mail are not allowed: this tool never sends email. Set that up in Gmail itself.',
		);
	const criteria = criteriaFrom(flags);
	if (!Object.keys(criteria).length)
		throw new Error(
			'Usage: unsent filter-create <account> --from/--to/--subject/--query ... then actions like --label X --archive',
		);
	const add = [
		...flagList(flags.label),
		...flagList(flags.category).map((c) => `CATEGORY_${c.toUpperCase()}`),
	];
	const remove: string[] = [];
	for (const [name, op, label] of SWITCHES)
		if (flags[name] === true) (op === '+' ? add : remove).push(label);
	if (!add.length && !remove.length)
		throw new Error(
			'Say what the filter does: --label X, --archive, --mark-read, --star, --trash, --important, --never-important, --never-spam or --category',
		);
	return {
		criteria,
		action: {
			...(add.length ? { addLabels: add } : {}),
			...(remove.length ? { removeLabels: remove } : {}),
		},
	};
}
