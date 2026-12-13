// End-to-end test of the `gmail` command against a real linked account.
// Creates ONE reply draft addressed to the account itself, checks it joined the
// right thread with the right headers, updates it, then deletes it (always,
// even when a check fails). It never sends.
// Usage: node test/end-to-end.mjs [account]
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listAccounts, resolveAccount } from '../src/config/index.mjs';
import { gmailRequest } from '../src/api/index.mjs';
import { headerValue, extractContent } from '../src/mail/index.mjs';

const cli = new URL('../bin/gmail.mjs', import.meta.url).pathname;
const run = (...args) =>
	JSON.parse(execFileSync('node', [cli, ...args], { encoding: 'utf8' }));
const check = (pass, label) => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};

const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with. Run gmail link.');
const account = resolveAccount(email);

const help = spawnSync('node', [cli], { encoding: 'utf8' }).stderr;
check(help.includes('gmail draft'), 'help lists the commands');
check(!/^\s*gmail send/m.test(help), 'help has no send command');
check(
	run('accounts').some((a) => a.email === email),
	`accounts has ${email}`,
);

const hits = run('search', 'in:inbox newer_than:30d', '--account', email);
check(hits.length > 0 && Boolean(hits[0].id), `search: ${hits.length} found`);
check(
	run('search', 'newer_than:30d', '--max', '2').length > 0,
	'search across all accounts',
);
const target = hits[0];
const thread = run('thread', email, target.threadId);
check(
	thread.messages.length > 0,
	`thread: ${thread.messages.length} message(s)`,
);
check(run('message', email, target.id).id === target.id, 'message');

const bodyFile = join(tmpdir(), 'gmail-test-body.txt');
writeFileSync(bodyFile, 'gmail self-test, "quotes" and\nnew lines.');
const draft = run(
	'draft',
	email,
	'--reply',
	target.id,
	'--to',
	email,
	'--body-file',
	bodyFile,
);
try {
	check(
		draft.inThread && draft.threadId === target.threadId,
		`draft joined thread ${draft.threadId}`,
	);
	const saved = (
		await gmailRequest(account, `/drafts/${draft.draftId}`, {
			query: { format: 'full' },
		})
	).message;
	const subject = headerValue(saved, 'Subject');
	check(
		headerValue(saved, 'In-Reply-To') !== '' && /^Re: /i.test(subject),
		`threading headers set (subject "${subject}")`,
	);
	check(headerValue(saved, 'To') === email, 'addressed only to the account');
	check(
		extractContent(saved.payload).body.includes('"quotes" and\nnew lines'),
		'body kept quotes and new lines',
	);
	const updated = run(
		'update-draft',
		email,
		draft.draftId,
		'--reply',
		target.id,
		'--to',
		email,
		'--body',
		'updated',
	);
	check(updated.draftId === draft.draftId, 'update-draft');
	check(
		run('drafts', email).some((d) => d.draftId === draft.draftId),
		'drafts lists it',
	);
} finally {
	await gmailRequest(account, `/drafts/${draft.draftId}`, {
		method: 'DELETE',
	});
	rmSync(bodyFile, { force: true });
}
const gone = await gmailRequest(account, `/drafts/${draft.draftId}`).then(
	() => false,
	() => true,
);
check(gone, 'test draft deleted');
const refused = await gmailRequest(account, '/messages/send', {
	method: 'POST',
	body: {},
}).then(
	() => false,
	(e) => /not allowed/.test(e.message),
);
check(refused, 'a send call is refused before it reaches Google');
