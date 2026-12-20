import { formatMessageText } from './format-message-text.ts';
import { formatYaml } from './format-yaml.ts';

type Row = Parameters<typeof formatMessageText>[0];
type Rec = Record<string, unknown>;

const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null;
const isRow = (v: unknown): v is Row => isRec(v) && ('id' in v || 'error' in v);
// The extra row a search adds when an account has more results.
const isPageRow = (
	v: unknown,
): v is { account: string; nextPageToken: string } =>
	isRec(v) && 'nextPageToken' in v;

// Message blocks, then one line per account that has another page.
function blocks(list: unknown[]): string | undefined {
	const rows = list.filter(isRow);
	const pages = list.filter(isPageRow);
	if (!rows.length || rows.length + pages.length !== list.length)
		return undefined;
	const more = pages.map(
		(p) => `More from ${p.account}: --page-token ${p.nextPageToken}`,
	);
	return [...rows.map(formatMessageText), ...more].join('\n\n');
}

// --text: mail as readable blocks; anything else as YAML, which reads well too.
export function formatText(result: unknown): string {
	if (Array.isArray(result)) return blocks(result) ?? formatYaml(result);
	if (isRec(result) && Array.isArray(result['messages']))
		return blocks(result['messages'] as unknown[]) ?? formatYaml(result);
	return formatYaml(result);
}
