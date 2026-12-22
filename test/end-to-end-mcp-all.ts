// Every MCP tool, called through one real `unsent mcp` session. Reading tools
// run for real; tools that change mail run with dry-run; one draft is made
// for real (drafts are what this tool is for) and deleted at the end. Inputs
// that should fail are checked to fail cleanly (isError, not a crash).
// Usage: node test/end-to-end-mcp-all.ts [account]
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listAccounts } from '../src/config/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
const tmp = mkdtempSync(join(tmpdir(), 'gmail-mcp-all-'));
mkdirSync(join(tmp, 'empty'));
writeFileSync(join(tmp, 'none.json'), '[]');
const key = spawnSync(
	'security',
	['find-generic-password', '-s', 'anthropic-api-key', '-a', 'sujal', '-w'],
	{ encoding: 'utf8' },
).stdout.trim();

const srv = spawn('node', [cli, 'mcp'], {
	stdio: ['pipe', 'pipe', 'inherit'],
	env: {
		...process.env,
		UNSENT_NO_CLIPBOARD: '1',
		...(key ? { ANTHROPIC_API_KEY: key } : {}),
	},
});
const waiting = new Map<number, (r: Record<string, unknown>) => void>();
let buf = '';
srv.stdout.on('data', (d: Buffer) => {
	buf += d.toString();
	for (let i = buf.indexOf('\n'); i >= 0; i = buf.indexOf('\n')) {
		const msg = JSON.parse(buf.slice(0, i)) as Record<string, unknown>;
		buf = buf.slice(i + 1);
		waiting.get(msg['id'] as number)?.(msg);
	}
});
let next = 1;
const rpc = (method: string, params: object = {}) =>
	new Promise<Record<string, unknown>>((res) => {
		const id = next++;
		waiting.set(id, res);
		srv.stdin.write(
			`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`,
		);
	});
type Result = { isError?: boolean; content?: { text: string }[] };
const call = async (name: string, args: Record<string, unknown>) =>
	((await rpc('tools/call', { name, arguments: args }))['result'] ??
		{}) as Result;
const textOf = (r: Result) => r.content?.[0]?.text ?? '';
// MCP results are wrapped as untrusted email content: take the JSON inside.
const data = (r: Result): unknown => {
	const t = textOf(r);
	return JSON.parse(
		t.slice(
			t.indexOf('{') < t.indexOf('[') || t.indexOf('[') < 0
				? t.indexOf('{')
				: t.indexOf('['),
			t.lastIndexOf(t.trimEnd().endsWith(']') ? ']' : '}') + 1,
		),
	) as unknown;
};
let failed = 0;
const tested = new Set<string>();
const check = (name: string, pass: boolean, label: string, detail = '') => {
	tested.add(name);
	console.log(
		`${pass ? 'PASS' : 'FAIL'}  ${name}: ${label}${pass ? '' : `  ${detail.slice(0, 200)}`}`,
	);
	if (!pass) failed++;
};
const ok = async (
	name: string,
	args: Record<string, unknown>,
	label: string,
) => {
	const r = await call(name, args);
	check(name, !r.isError && textOf(r).length > 0, label, textOf(r));
	return r;
};
const fails = async (
	name: string,
	args: Record<string, unknown>,
	re: RegExp,
	label: string,
) => {
	const r = await call(name, args);
	check(name, r.isError === true && re.test(textOf(r)), label, textOf(r));
};

try {
	await rpc('initialize', {
		protocolVersion: '2025-06-18',
		capabilities: {},
		clientInfo: { name: 'test', version: '1' },
	});
	const tools = (
		(await rpc('tools/list'))['result'] as { tools: { name: string }[] }
	).tools.map((t) => t.name);
	const a = [email];
	const dry = { 'dry-run': true };
	const rows = data(
		await ok(
			'search',
			{ args: ['newer_than:30d'], account: email, max: '3' },
			'searches',
		),
	) as { id?: string; threadId?: string }[];
	const msg = rows.find((r) => r.id);
	const id = msg?.id ?? 'x';
	const thread = msg?.threadId ?? 'x';
	const withFile =
		(
			data(
				await ok(
					'search',
					{
						args: ['has:attachment newer_than:365d'],
						account: email,
						max: '1',
					},
					'finds mail with attachments',
				),
			) as { id?: string }[]
		).find((r) => r.id)?.id ?? id;

	await ok('accounts', {}, 'lists accounts');
	for (const s of ['inbox', 'unread', 'today'])
		await ok(s, { account: email, max: '2' }, 'shortcut search');
	await ok('thread', { args: [email, thread] }, 'reads a thread');
	const full = data(
		await ok('message', { args: [email, withFile] }, 'reads a message'),
	) as { attachments?: { attachmentId: string; filename: string }[] };
	await ok('raw', { args: [email, id] }, 'raw message');
	const att = full.attachments?.[0];
	if (att)
		await ok(
			'attachment',
			{
				args: [
					email,
					withFile,
					att.attachmentId,
					att.filename,
					join(tmp, 'one'),
				],
			},
			'downloads one attachment',
		);
	else
		check('attachment', true, 'no attachment in the newest year (skipped)');
	await ok(
		'attachments',
		{ args: [email, withFile, join(tmp, 'all')] },
		'downloads all attachments',
	);

	const made = data(
		await ok(
			'draft',
			{
				args: a,
				subject: `gmail-cli-mcp-${String(Date.now())}`,
				body: 'mcp test draft',
			},
			'makes a real draft (no recipient)',
		),
	) as { draftId: string };
	await ok('drafts', { args: a }, 'lists drafts');
	await ok('draft_show', { args: [email, made.draftId] }, 'shows the draft');
	await ok(
		'update_draft',
		{ args: [email, made.draftId], body: 'changed', ...dry },
		'update (dry-run)',
	);
	await ok(
		'delete_draft',
		{ args: [email, made.draftId] },
		'deletes the test draft for real',
	);
	await ok('aliases', { args: a }, 'send-as addresses');

	const labels = data(
		await ok('labels', { args: a, user: true }, 'user labels'),
	) as { name: string }[];
	const some = labels[0]?.name ?? 'INBOX';
	await ok(
		'label',
		{ args: [email, id], add: ['STARRED'], ...dry },
		'label (dry-run)',
	);
	await ok(
		'label_create',
		{ args: [email, `gmail-cli-mcp-${String(Date.now())}`], ...dry },
		'create (dry-run)',
	);
	await ok(
		'label_rename',
		{ args: [email, some, `${some}-renamed`], ...dry },
		'rename (dry-run)',
	);
	await ok(
		'label_delete',
		{ args: [email, some], ...dry },
		'delete (dry-run)',
	);
	await ok('label_suggest', { args: [email, id] }, 'suggests labels');
	for (const t of [
		'archive',
		'unarchive',
		'mark_read',
		'mark_unread',
		'star',
		'unstar',
		'important',
		'unimportant',
		'spam',
		'unspam',
		'trash',
		'untrash',
	])
		await ok(t, { args: [email, id], ...dry }, 'dry-run');

	await ok('schema', {}, 'schema');
	await ok('top_senders', { args: a, scan: '50', top: '3' }, 'top senders');
	await ok('stats', { args: a }, 'stats');
	await ok('size', { args: a, query: 'newer_than:7d', scan: '20' }, 'size');
	await ok('profile', { args: a }, 'profile');
	await fails(
		'watch',
		{
			args: ['subject:gmail-cli-never-xyz'],
			account: email,
			timeout: '3s',
			interval: '5s',
		},
		/Timed out/,
		'times out cleanly',
	);
	await fails(
		'push_start',
		{ args: a, topic: 'not-a-topic' },
		/Usage/,
		'refuses a bad topic',
	);
	await ok('push_stop', { args: a }, 'stops push (nothing was on)');

	await ok('filters', { args: a }, 'lists filters');
	await ok(
		'filter_create',
		{ args: a, from: 'x@example.com', star: true, ...dry },
		'create (dry-run)',
	);
	await fails(
		'filter_delete',
		{ args: [email, 'nope'], ...dry },
		/No filter/,
		'missing filter is an error',
	);
	await ok(
		'filters_apply',
		{ args: [email, join(tmp, 'none.json')], ...dry },
		'apply (dry-run)',
	);
	await ok(
		'filter_test',
		{ args: a, from: 'x@example.com' },
		'tests a filter',
	);
	await ok('mail_settings', { args: a }, 'settings');
	await ok('vacation_off', { args: a, ...dry }, 'vacation off (dry-run)');
	await ok('imap', { args: [email, 'on'], ...dry }, 'imap (dry-run)');
	await ok('pop', { args: [email, 'off'], ...dry }, 'pop (dry-run)');
	await ok('signature', { args: a }, 'shows signature');

	await ok(
		'backup',
		{
			args: [email, join(tmp, 'backup')],
			query: 'newer_than:2d',
			max: '3',
			...dry,
		},
		'backup (dry-run)',
	);
	await ok(
		'restore',
		{ args: [email, join(tmp, 'empty')], ...dry },
		'restore (dry-run)',
	);
	await ok(
		'export',
		{
			args: a,
			query: 'newer_than:2d',
			max: '2',
			mbox: join(tmp, 'x.mbox'),
		},
		'exports an mbox',
	);
	await ok('cache_clear', {}, 'clears the cache');
	await ok(
		'notmuch_sync',
		{
			args: [email, join(tmp, 'nm')],
			query: 'newer_than:2d',
			max: '2',
			...dry,
		},
		'notmuch (dry-run)',
	);
	if (key)
		await ok(
			'summarize',
			{ args: [email, thread], last: '2' },
			'summarizes for real',
		);
	else check('summarize', true, 'no Anthropic key (skipped)');

	await ok('contacts', { args: [email, 'a'] }, 'finds contacts');
	await ok('calendars', { args: a }, 'lists calendars');
	await ok('events', { args: a, days: '3' }, 'lists events');
	await ok(
		'event_add',
		{ args: a, title: 'mcp test', start: '2030-01-01', ...dry },
		'add (dry-run)',
	);
	await fails(
		'event_delete',
		{ args: [email, 'gmailclinosuchevent'], ...dry },
		/404|Not Found/i,
		'missing event is an error',
	);

	const untested = tools.filter((t) => !tested.has(t));
	check(
		'(all)',
		untested.length === 0,
		`every one of the ${String(tools.length)} tools was called`,
		untested.join(', '),
	);
	await fails(
		'link',
		{ args: a },
		/Unknown tool/,
		'sign-in is not offered over MCP',
	);
} finally {
	srv.stdin.end();
	rmSync(tmp, { recursive: true, force: true });
}
if (failed) process.exitCode = 1;
