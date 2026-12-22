// Live test of the reading and search features against a real linked account:
// links, paging (--max, --page-token, --all), --headers, --body/--max-body, the
// inbox/unread/today shortcuts and the UNSENT_ACCOUNT default. Read-only.
// Usage: node test/end-to-end-search.ts [account]
import { execFileSync, spawnSync } from 'node:child_process';
import { listAccounts } from '../src/config/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const run = (args: string[], env: Record<string, string> = {}): unknown =>
	JSON.parse(
		execFileSync('node', [cli, ...args], {
			encoding: 'utf8',
			env: { ...process.env, ...env },
			maxBuffer: 64 * 1024 * 1024,
		}),
	);
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};
type Row = {
	id?: string;
	threadId?: string;
	link?: string;
	error?: string;
	nextPageToken?: string;
	headers?: Record<string, string>;
	body?: string;
	account?: string;
};
const msgs = (rows: unknown): Row[] => (rows as Row[]).filter((r) => r.id);

const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
const q = 'newer_than:60d';

const first = run(['search', q, '--account', email, '--max', '3']) as Row[];
check(msgs(first).length === 3, 'search --max 3 returns 3 messages');
check(
	msgs(first).every((r) => r.link?.endsWith(`#all/${r.threadId ?? ''}`)),
	'every result carries a thread link',
);
const token = first.find((r) => r.nextPageToken)?.nextPageToken;
check(Boolean(token), 'a next-page token row is included');

const second = msgs(
	run([
		'search',
		q,
		'--account',
		email,
		'--max',
		'3',
		'--page-token',
		token ?? '',
	]),
);
const firstIds = new Set(msgs(first).map((r) => r.id));
check(
	second.length > 0 && second.every((r) => !firstIds.has(r.id)),
	'--page-token returns the next, different page',
);

const refused = spawnSync('node', [cli, 'search', q, '--page-token', 'abc'], {
	encoding: 'utf8',
});
check(
	refused.status !== 0 && /--account/.test(refused.stderr),
	'--page-token without --account is refused',
);

const all = run([
	'search',
	`${q} -in:chats`,
	'--account',
	email,
	'--all',
]) as Row[];
check(
	msgs(all).length > 3 && !all.some((r) => r.nextPageToken || r.error),
	`--all follows every page (${msgs(all).length} messages, no errors)`,
);

const rich = msgs(
	run([
		'search',
		q,
		'--account',
		email,
		'--max',
		'2',
		'--headers',
		'List-Id,Message-ID',
		'--body',
		'--max-body',
		'80',
	]),
);
check(
	rich.every(
		(r) => r.headers && 'List-Id' in r.headers && 'Message-ID' in r.headers,
	),
	'--headers adds the asked-for headers',
);
check(
	rich.every((r) => typeof r.body === 'string' && r.body.length <= 120),
	'--body includes the text, trimmed by --max-body',
);

for (const s of ['inbox', 'unread', 'today']) {
	const rows = run([s, '--account', email, '--max', '2']) as Row[];
	check(
		!rows.some((r) => r.error),
		`${s} shortcut runs without errors (${msgs(rows).length} messages)`,
	);
}

const tid = msgs(first)[0]?.threadId ?? '';
const viaEnv = run(['thread', '', tid], { UNSENT_ACCOUNT: email }) as {
	account: string;
};
check(
	viaEnv.account === email,
	'UNSENT_ACCOUNT is used when no account is named',
);
