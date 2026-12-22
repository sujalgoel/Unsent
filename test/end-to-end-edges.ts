// Edge cases across every command, as one table: bad input, missing things,
// empty results, limits and clamps, refusals, environment switches. Each row
// runs the real CLI and checks the exit code (and, where it matters, the
// output). Nothing here changes mail: every row either only reads, fails
// before changing anything, or uses --dry-run.
// Usage: node test/end-to-end-edges.ts [account]
import { spawnSync } from 'node:child_process';
import {
	mkdtempSync,
	rmSync,
	truncateSync,
	writeFileSync,
	mkdirSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listAccounts } from '../src/config/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
const tmp = mkdtempSync(join(tmpdir(), 'gmail-edges-'));
const f = (name: string, text: string) => {
	const p = join(tmp, name);
	writeFileSync(p, text);
	return p;
};
const big = join(tmp, 'big.bin');
writeFileSync(big, '');
truncateSync(big, 26 * 1024 * 1024); // sparse: 26 MB on paper, nothing on disk
const emptyDir = join(tmp, 'empty');
mkdirSync(emptyDir);

type Out = { code: number | null; out: string; err: string };
type Row = [
	label: string,
	args: string[],
	exit: number,
	check?: (o: Out) => boolean,
	env?: Record<string, string>,
	input?: string,
];
const json = (s: string): unknown => JSON.parse(s);
const arr = (s: string) => json(s) as Record<string, unknown>[];
const obj = (s: string) => json(s) as Record<string, unknown>;
const none = `subject:gmail-cli-nothing-${String(Date.now())}`;
const BAD_MSG = '18f0000000000000';

const rows: Row[] = [
	// usage
	[
		'no command prints help, exit 0',
		[],
		0,
		(o) => o.err.includes('unsent search'),
	],
	['unknown command', ['frobnicate'], 2],
	['message with no id', ['message', email], 2],
	['bad --format', ['accounts', '--format', 'xml'], 2],
	['completion for an unknown shell', ['completion', 'powershell'], 2],
	['link --with something unknown', ['link', '--with', 'drive'], 2],
	[
		'link --with and --read-only together',
		['link', '--with', 'contacts', '--read-only'],
		2,
		(o) => o.err.includes('full link'),
	],
	// accounts
	['unknown account', ['labels', 'nobody@example.com'], 3],
	[
		'an account part that matches several',
		['labels', 'gmail'],
		1,
		(o) => o.err.includes('more than one'),
	],
	[
		'UNSENT_ACCOUNT picks the default',
		['labels', '--user'],
		0,
		undefined,
		{ UNSENT_ACCOUNT: email },
	],
	// search
	[
		'search with no matches is []',
		['search', none, '--account', email],
		0,
		(o) => arr(o.out).length === 0,
	],
	[
		'no matches as csv prints nothing but a newline',
		['search', none, '--account', email, '--format', 'csv'],
		0,
		(o) => o.out.trim() === '',
	],
	[
		'--max 0 is raised to 1',
		['search', 'newer_than:30d', '--account', email, '--max', '0'],
		0,
		(o) => arr(o.out).filter((r) => r['id']).length === 1,
	],
	[
		'--max 100000 is capped',
		[
			'search',
			'newer_than:365d',
			'--account',
			email,
			'--max',
			'100000',
			'--fields',
			'id',
		],
		0,
		(o) => arr(o.out).filter((r) => r['id']).length <= 100,
	],
	['--page-token needs --account', ['search', 'x', '--page-token', 'abc'], 2],
	[
		// Gmail ignores a token it doesn't know rather than failing
		'a made-up --page-token returns no messages',
		['search', 'x', '--account', email, '--page-token', 'garbage'],
		0,
		(o) => arr(o.out).every((r) => !r['id']),
	],
	[
		'--fields with an unknown field gives null',
		[
			'search',
			'newer_than:30d',
			'--account',
			email,
			'--max',
			'1',
			'--fields',
			'id,nope',
		],
		0,
		(o) => arr(o.out).every((r) => 'nope' in r && r['nope'] === null),
	],
	[
		'unicode in a query',
		['search', 'subject:(नमस्ते 🙂)', '--account', email],
		0,
		(o) => Array.isArray(json(o.out)),
	],
	// reading
	['a missing message', ['message', email, BAD_MSG], 4],
	['a missing thread', ['thread', email, BAD_MSG], 4],
	['raw of a missing message', ['raw', email, BAD_MSG], 4],
	[
		'attachments of a missing message',
		['attachments', email, BAD_MSG, tmp],
		4,
	],
	[
		'an id that would reach another endpoint',
		['message', email, '../profile'],
		2,
	],
	['an id with %2e%2e in it', ['message', email, '%2e%2e/profile'], 2],
	[
		'an id with a query string in it',
		['message', email, 'abc?format=raw'],
		2,
	],
	[
		'organizing with a sneaky id is refused even on --dry-run',
		['star', email, '../../settings/filters', '--dry-run'],
		2,
	],
	[
		'…and for real it is refused before any call',
		['star', email, '../../settings/filters'],
		2,
	],
	// drafts
	[
		'a draft with no body is allowed (Gmail allows it too)',
		[
			'draft',
			email,
			'--to',
			'a@example.com',
			'--subject',
			's',
			'--dry-run',
		],
		0,
	],
	[
		'draft attaching a file that is not there',
		[
			'draft',
			email,
			'--to',
			'a@example.com',
			'--subject',
			's',
			'--body',
			'b',
			'--attach',
			join(tmp, 'nope.pdf'),
			'--dry-run',
		],
		1,
	],
	[
		'draft attaching more than 25 MB',
		[
			'draft',
			email,
			'--to',
			'a@example.com',
			'--subject',
			's',
			'--body',
			'b',
			'--attach',
			big,
			'--dry-run',
		],
		1,
		(o) => /25 MB/.test(o.err),
	],
	[
		'reply to a missing message',
		['draft', email, '--reply', BAD_MSG, '--body', 'b', '--dry-run'],
		4,
	],
	[
		'update a missing draft',
		['update-draft', email, 'r-00000000000000000000', '--body', 'b'],
		4,
	],
	[
		'delete a missing draft',
		['delete-draft', email, 'r-00000000000000000000'],
		4,
	],
	[
		'show a missing draft',
		['draft-show', email, 'r-00000000000000000000'],
		4,
	],
	[
		'body from stdin with --body-file -',
		[
			'draft',
			email,
			'--to',
			'a@example.com',
			'--subject',
			's',
			'--body-file',
			'-',
			'--dry-run',
		],
		0,
		(o) => obj(o.out)['dryRun'] === true,
		undefined,
		'from stdin',
	],
	// organize
	['archive with no ids', ['archive', email], 2],
	[
		'archive --query with no matches changes nothing',
		['archive', email, '--query', none, '--dry-run'],
		0,
		(o) => obj(o.out)['count'] === 0,
	],
	[
		'label with a label that does not exist',
		['label', email, BAD_MSG, '--add', 'gmail-cli-no-such-label'],
		4,
	],
	[
		'deleting a system label',
		['label-delete', email, 'INBOX', '--dry-run'],
		1,
		(o) => /system/i.test(o.err),
	],
	[
		'creating a label that exists',
		['label-create', email, 'INBOX', '--dry-run'],
		1,
	],
	[
		'ids read from stdin',
		['star', email, '-', '--dry-run'],
		0,
		(o) => obj(o.out)['count'] === 2,
		undefined,
		`${BAD_MSG}\n${BAD_MSG.replace('0', '1')}\n`,
	],
	// output
	[
		'--safe on a command with no email text changes nothing',
		['labels', email, '--user', '--safe'],
		0,
		(o) => !o.out.includes('UNTRUSTED'),
	],
	[
		'yaml of an empty list',
		['search', none, '--account', email, '--format', 'yaml'],
		0,
		(o) => o.out.trim() === '[]',
	],
	// watch
	['watch with a bad --interval', ['watch', 'x', '--interval', 'fast'], 2],
	[
		'watch --stream with nothing new ends cleanly at the timeout',
		[
			'watch',
			none,
			'--account',
			email,
			'--stream',
			'--timeout',
			'6s',
			'--interval',
			'1s',
		],
		0,
		(o) => o.out === '',
	],
	['push-start with no topic', ['push-start', email], 2],
	// settings and filters
	[
		'filter-create with no criteria',
		['filter-create', email, '--star', '--dry-run'],
		2,
	],
	[
		'filter-create with no action',
		['filter-create', email, '--from', 'x@example.com', '--dry-run'],
		2,
		(o) => o.err.includes('Say what the filter does'),
	],
	[
		'filter-create with a label that does not exist',
		[
			'filter-create',
			email,
			'--from',
			'x@example.com',
			'--label',
			'gmail-cli-no-such-label',
			'--dry-run',
		],
		4,
	],
	[
		'filter-delete of a missing filter',
		['filter-delete', email, 'ANe1Bmj-nope'],
		1,
		(o) => o.err.includes('No filter'),
	],
	[
		'filters-apply with broken JSON',
		['filters-apply', email, f('bad.json', '{nope'), '--dry-run'],
		1,
	],
	[
		'filters-apply with filters missing parts',
		[
			'filters-apply',
			email,
			f('parts.json', '[{"criteria":{}}]'),
			'--dry-run',
		],
		1,
		(o) => o.err.includes('criteria'),
	],
	[
		'filters-apply refuses a forwarding filter',
		[
			'filters-apply',
			email,
			f(
				'fwd.json',
				'[{"criteria":{"from":"a@x.com"},"action":{"forward":"b@y.com"}}]',
			),
		],
		1,
		(o) => o.err.includes('never sends'),
	],
	[
		'filters-apply with a missing label changes nothing',
		[
			'filters-apply',
			email,
			f(
				'lbl.json',
				'[{"criteria":{"from":"a@x.com"},"action":{"addLabels":["gmail-cli-no-such-label"]}}]',
			),
		],
		4,
	],
	['imap with a bad state', ['imap', email, 'maybe'], 2],
	[
		'signature for an address that is not yours',
		['signature', email, '--from', 'nobody@example.com'],
		1,
	],
	// backup, export, restore
	['backup with no folder', ['backup', email], 2],
	[
		'export with both --mbox and --eml',
		[
			'export',
			email,
			'--mbox',
			join(tmp, 'a.mbox'),
			'--eml',
			join(tmp, 'e'),
		],
		2,
	],
	['export with neither', ['export', email], 2],
	[
		'export of nothing writes an empty mbox',
		['export', email, '--query', none, '--mbox', join(tmp, 'none.mbox')],
		0,
		(o) => obj(o.out)['messages'] === 0,
	],
	[
		'restore from a folder with no mail',
		['restore', email, emptyDir, '--dry-run'],
		0,
		(o) => obj(o.out)['messages'] === 0,
	],
	[
		'restore from a path that is not there',
		['restore', email, join(tmp, 'nope'), '--dry-run'],
		1,
	],
	[
		'restore of an mbox counts its messages',
		[
			'restore',
			email,
			f(
				'two.mbox',
				'From a Mon Jan  1 00:00:00 2024\nSubject: a\n\nx\n\nFrom b Mon Jan  1 00:00:00 2024\nSubject: b\n\ny\n',
			),
			'--dry-run',
		],
		0,
		(o) => obj(o.out)['messages'] === 2,
	],
	['notmuch-sync with no folder', ['notmuch-sync', email], 2],
	// contacts, calendar, summaries
	['contacts with no name', ['contacts', email], 2],
	[
		'contacts that match nobody',
		['contacts', email, 'zzqxjvgmailclinobody'],
		0,
		(o) => (obj(o.out)['contacts'] as unknown[]).length === 0,
	],
	[
		'events --days 0 falls back to a week',
		['events', email, '--days', '0'],
		0,
		(o) => obj(o.out)['days'] === 7,
	],
	[
		'events --days 9999 is capped at a year',
		['events', email, '--days', '9999'],
		0,
		(o) => obj(o.out)['days'] === 366,
	],
	[
		'events of a calendar that is not there',
		['events', email, '--calendar', 'nope@group.calendar.google.com'],
		4,
	],
	[
		'event-add with a bad start',
		['event-add', email, '--title', 'x', '--start', 'someday', '--dry-run'],
		2,
	],
	[
		'event-add with no title',
		['event-add', email, '--start', '2027-01-05', '--dry-run'],
		2,
	],
	[
		'event-add refuses guests',
		[
			'event-add',
			email,
			'--title',
			'x',
			'--start',
			'2027-01-05',
			'--guest',
			'a@b.c',
			'--dry-run',
		],
		1,
		(o) => o.err.includes('never sends'),
	],
	[
		'event-delete of a missing event',
		['event-delete', email, 'gmailclinosuchevent'],
		4,
	],
	['summarize a missing thread', ['summarize', email, BAD_MSG], 4],
	[
		'summarize with no credentials',
		['summarize', email, '__THREAD__'],
		3,
		undefined,
		{ ANTHROPIC_API_KEY: '', HOME: tmp },
	],
	// read-only switches
	[
		'UNSENT_READ_ONLY=false still allows changes',
		['archive', email, BAD_MSG, '--dry-run'],
		0,
		undefined,
		{ UNSENT_READ_ONLY: 'false' },
	],
	[
		'UNSENT_READ_ONLY=0 still allows changes',
		['archive', email, BAD_MSG, '--dry-run'],
		0,
		undefined,
		{ UNSENT_READ_ONLY: '0' },
	],
	[
		'UNSENT_READ_ONLY=yes refuses changes',
		['archive', email, BAD_MSG, '--dry-run'],
		8,
		undefined,
		{ UNSENT_READ_ONLY: 'yes' },
	],
	[
		'UNSENT_ALLOW with spaces',
		['labels', email, '--user'],
		0,
		undefined,
		{ UNSENT_ALLOW: ' search , labels ' },
	],
	[
		'UNSENT_READ_ONLY also blocks drafts',
		[
			'draft',
			email,
			'--to',
			'a@example.com',
			'--subject',
			's',
			'--body',
			'b',
			'--dry-run',
		],
		8,
		undefined,
		{ UNSENT_READ_ONLY: '1' },
	],
	// never send
	[
		'no command contains send',
		['schema'],
		0,
		(o) => !/"name": "[^"]*\bsend\b/.test(o.out),
	],
];

// A real thread id for the summarize-without-credentials row.
const found = spawnSync(
	'node',
	[cli, 'search', 'newer_than:30d', '--account', email, '--max', '1'],
	{ encoding: 'utf8' },
);
const anyThread =
	(arr(found.stdout).find((r) => r['threadId'])?.['threadId'] as
		string | undefined) ?? BAD_MSG;

// A row's own check; output that isn't what it expects (bad JSON) is a fail.
function passes(check: Row[3], o: Out): boolean {
	try {
		return check ? check(o) : true;
	} catch {
		return false;
	}
}

let failed = 0;
try {
	for (const [label, args, exit, check, env, input] of rows) {
		const a = args.map((x) => (x === '__THREAD__' ? anyThread : x));
		const r = spawnSync('node', [cli, ...a], {
			encoding: 'utf8',
			env: { ...process.env, UNSENT_NO_CLIPBOARD: '1', ...env },
			timeout: 120_000,
			...(input !== undefined
				? { input }
				: { stdio: ['ignore', 'pipe', 'pipe'] }),
		});
		const o: Out = { code: r.status, out: r.stdout, err: r.stderr };
		const ok = o.code === exit && passes(check, o);
		console.log(
			`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `  (exit ${String(o.code)}, wanted ${String(exit)}): ${(o.err || o.out).trim().slice(0, 160)}`}`,
		);
		if (!ok) failed++;
	}
} finally {
	rmSync(tmp, { recursive: true, force: true });
}
if (failed) process.exitCode = 1;
