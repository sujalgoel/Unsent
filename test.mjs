// End-to-end test of the `gmail` command against a real account. Creates ONE reply
// draft addressed to the account itself, checks it joined the right thread with the
// right headers, updates it, then deletes it. Never sends.
// Usage: node test.mjs [account]
import { execFileSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as L from './lib.mjs';

const account = process.argv[2] ?? L.accounts()[0]?.email;
const cli = new URL('./gmail.mjs', import.meta.url).pathname;
const run = (...a) =>
	JSON.parse(execFileSync('node', [cli, ...a], { encoding: 'utf8' }));
const ok = (cond, msg) => {
	console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`);
	if (!cond) process.exitCode = 1;
};

const help = (await import('node:child_process')).spawnSync('node', [cli], {
	encoding: 'utf8',
}).stderr;
ok(
	help.includes('gmail draft') &&
		!/\bsend\b/i.test(
			help.replace(/no send|refuses any \/send|cannot send/gi, ''),
		),
	'help lists the commands and no send command',
);
ok(
	!/send/i.test(
		execFileSync('node', [cli], {
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'pipe'],
		}) || '',
	),
	'help lists no send command',
);
ok(
	run('accounts').some((a) => a.email === account),
	`accounts has ${account}`,
);

const hits = run(
	'search',
	'in:inbox newer_than:30d',
	'--account',
	account,
	'--max',
	'5',
);
ok(
	hits.length > 0 && hits[0].id,
	`search: ${hits.length} (newest "${hits[0]?.subject}")`,
);
ok(
	run('search', 'newer_than:30d', '--max', '2').length > 0,
	'search across all accounts',
);

const target = hits[0];
const t = run('thread', account, target.threadId);
ok(
	t.messages.length > 0 && typeof t.messages.at(-1).body === 'string',
	`thread: ${t.messages.length} message(s)`,
);
ok(run('message', account, target.id).id === target.id, 'message');

const f = join(tmpdir(), 'gmail-test-body.txt');
writeFileSync(
	f,
	'gmail self-test, "quotes" and\nnew lines, deleted automatically.',
);
const d = run(
	'draft',
	account,
	'--reply',
	target.id,
	'--to',
	account,
	'--body-file',
	f,
);
ok(
	d.draftId && d.inThread && d.threadId === target.threadId,
	`draft joined thread ${d.threadId}`,
);
const acct = L.resolveAccount(account);
const g = (
	await L.gmail(acct, `/drafts/${d.draftId}`, { query: { format: 'full' } })
).message;
ok(
	L.header(g, 'In-Reply-To') !== '' && /^Re: /i.test(L.header(g, 'Subject')),
	`threading headers (subject "${L.header(g, 'Subject')}")`,
);
ok(L.header(g, 'To') === account, 'addressed only to the account itself');
ok(
	L.extract(g.payload).body.includes('"quotes" and\nnew lines'),
	'body kept quotes and newlines',
);

ok(
	run(
		'update-draft',
		account,
		d.draftId,
		'--reply',
		target.id,
		'--to',
		account,
		'--body',
		'updated',
	).draftId === d.draftId,
	'update-draft',
);
ok(
	run('drafts', account, '--max', '10').some((x) => x.draftId === d.draftId),
	'drafts lists it',
);

await L.gmail(acct, `/drafts/${d.draftId}`, { method: 'DELETE' });
ok(
	await L.gmail(acct, `/drafts/${d.draftId}`).then(
		() => false,
		() => true,
	),
	'test draft deleted',
);
let refused = false;
try {
	await L.gmail(acct, '/messages/send', { method: 'POST', body: {} });
} catch (e) {
	refused = /not allowed/.test(e.message);
}
ok(refused, 'a /send call is refused before reaching Google');
rmSync(f, { force: true });
