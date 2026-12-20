import type { NamedFilter } from '../types/index.ts';

// Gmail's own filter export format (Settings → Filters → Export): an Atom feed,
// one <entry> per filter, its settings as <apps:property name= value=/>.
type Criteria = NamedFilter['criteria'];
const TEXT: [keyof Criteria, string][] = [
	['from', 'from'],
	['to', 'to'],
	['subject', 'subject'],
	['query', 'hasTheWord'],
	['negatedQuery', 'doesNotHaveTheWord'],
];
// System label changes Gmail's XML writes as switches.
const SWITCHES: [string, 'add' | 'remove', string][] = [
	['shouldArchive', 'remove', 'INBOX'],
	['shouldMarkAsRead', 'remove', 'UNREAD'],
	['shouldStar', 'add', 'STARRED'],
	['shouldTrash', 'add', 'TRASH'],
	['shouldAlwaysMarkAsImportant', 'add', 'IMPORTANT'],
	['shouldNeverMarkAsImportant', 'remove', 'IMPORTANT'],
	['shouldNeverSpam', 'remove', 'SPAM'],
];
const SYSTEM = new Set(SWITCHES.map((s) => s[2]));
const ENTITIES: Record<string, string> = {
	quot: '"',
	apos: "'",
	lt: '<',
	gt: '>',
	amp: '&',
};

const esc = (s: string) =>
	s.replace(/[<>&"']/g, (c) => `&#${String(c.charCodeAt(0))};`);
const unesc = (s: string) =>
	s.replace(/&(#\d+|quot|apos|lt|gt|amp);/g, (_, e: string) =>
		e.startsWith('#')
			? String.fromCharCode(Number(e.slice(1)))
			: (ENTITIES[e] ?? ''),
	);
const prop = (name: string, value: string) =>
	`<apps:property name='${name}' value='${esc(value)}'/>`;
const side = (f: NamedFilter, s: 'add' | 'remove') =>
	(s === 'add' ? f.action.addLabels : f.action.removeLabels) ?? [];

function criteriaProps(c: Criteria): string[] {
	const out = TEXT.filter(([k]) => c[k]).map(([k, name]) =>
		prop(name, String(c[k])),
	);
	if (c.hasAttachment) out.push(prop('hasAttachment', 'true'));
	if (c.size)
		out.push(
			prop('size', String(c.size)),
			prop(
				'sizeOperator',
				c.sizeComparison === 'smaller' ? 's_ss' : 's_sl',
			),
			prop('sizeUnit', 's_sb'),
		);
	return out;
}

function actionProps(f: NamedFilter): string[] {
	const out = SWITCHES.filter(([, s, label]) =>
		side(f, s).includes(label),
	).map(([name]) => prop(name, 'true'));
	for (const l of side(f, 'add').filter((x) => !SYSTEM.has(x)))
		out.push(
			l.startsWith('CATEGORY_')
				? prop(
						'smartLabelToApply',
						`^smartlabel_${l.slice(9).toLowerCase()}`,
					)
				: prop('label', l),
		);
	return out;
}

function readCriteria(p: Map<string, string>): Criteria {
	const c: Criteria = {};
	for (const [key, name] of TEXT) {
		const v = p.get(name);
		if (v) Object.assign(c, { [key]: v });
	}
	if (p.get('hasAttachment') === 'true') c.hasAttachment = true;
	const size = p.get('size');
	if (size)
		Object.assign(c, {
			size: Number(size),
			sizeComparison:
				p.get('sizeOperator') === 's_ss' ? 'smaller' : 'larger',
		});
	return c;
}

function readAction(
	p: Map<string, string>,
	labels: string[],
): NamedFilter['action'] {
	const add = [...labels];
	const remove: string[] = [];
	for (const [name, s, label] of SWITCHES)
		if (p.get(name) === 'true') (s === 'add' ? add : remove).push(label);
	const smart = p.get('smartLabelToApply');
	if (smart)
		add.push(
			`CATEGORY_${smart.replace(/^\^smartlabel_/, '').toUpperCase()}`,
		);
	const forward = p.get('forwardTo');
	return {
		...(add.length ? { addLabels: add } : {}),
		...(remove.length ? { removeLabels: remove } : {}),
		...(forward ? { forward } : {}),
	};
}

function readEntry(body: string): NamedFilter {
	const props = new Map<string, string>();
	const labels: string[] = [];
	for (const m of body.matchAll(
		/<apps:property\s+name=['"]([^'"]+)['"]\s+value=['"]([^'"]*)['"]\s*\/>/g,
	)) {
		const name = m[1] ?? '';
		const value = unesc(m[2] ?? '');
		if (name === 'label') labels.push(value);
		else props.set(name, value);
	}
	return { criteria: readCriteria(props), action: readAction(props, labels) };
}

export const filtersXml = {
	write(filters: NamedFilter[]): string {
		const entries = filters.map(
			(f) =>
				`<entry><category term='filter'></category><title>Mail Filter</title><content></content>${[...criteriaProps(f.criteria), ...actionProps(f)].join('')}</entry>`,
		);
		return `<?xml version='1.0' encoding='UTF-8'?><feed xmlns='http://www.w3.org/2005/Atom' xmlns:apps='http://schemas.google.com/apps/2006'><title>Mail Filters</title>${entries.join('')}</feed>\n`;
	},
	read(xml: string): NamedFilter[] {
		return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
			.slice(0, 1000)
			.map((m) => readEntry(m[1] ?? ''));
	},
};
