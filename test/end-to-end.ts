// End-to-end test of the `gmail` command against a real linked account.
// Creates ONE reply draft addressed to the account itself, checks it joined the
// right thread with the right headers, updates it, then deletes it (always,
// even when a check fails). It never sends.
// Usage: npm run test:live -- [account]
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listAccounts, resolveAccount } from '../src/config/index.ts';
import { gmailRequest } from '../src/api/index.ts';
import { headerValue, extractContent } from '../src/mail/index.ts';
import type { GmailMessage, MessageSummary } from '../src/types/index.ts';

// Run the CLI the same way this file runs: from source (.ts) or built (.js).
const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/gmail.${ext}`, import.meta.url).pathname;
const run = (...args: string[]): unknown =>
	JSON.parse(execFileSync('node', [cli, ...args], { encoding: 'utf8' }));
const check = (pass: boolean, label: string): void => {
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
	(run('accounts') as { email: string }[]).some((a) => a.email === email),
	`accounts has ${email}`,
);

const hits = run(
	'search',
	'in:inbox newer_than:30d',
	'--account',
	email,
) as MessageSummary[];
const target = hits[0];
if (!target) throw new Error(`No mail in the last 30 days for ${email}.`);
check(Boolean(target.id), `search: ${hits.length} found`);
check(
	(run('search', 'newer_than:30d', '--max', '2') as unknown[]).length > 0,
	'search across all accounts',
);
const thread = run('thread', email, target.threadId) as {
	messages: unknown[];
};
check(
	thread.messages.length > 0,
	`thread: ${thread.messages.length} message(s)`,
);
check(
	(run('message', email, target.id) as { id: string }).id === target.id,
	'message',
);

const bodyFile = join(tmpdir(), 'gmail-test-body.txt');
writeFileSync(bodyFile, 'gmail self-test, "quotes" and\nnew lines.');
type Draft = { draftId: string; threadId?: string; inThread?: boolean };
const draft = run(
	'draft',
	email,
	'--reply',
	target.id,
	'--to',
	email,
	'--body-file',
	bodyFile,
) as Draft;
try {
	check(
		Boolean(draft.inThread) && draft.threadId === target.threadId,
		`draft joined thread ${draft.threadId}`,
	);
	const saved = (
		await gmailRequest<{ message: GmailMessage }>(
			account,
			`/drafts/${draft.draftId}`,
			{
				query: { format: 'full' },
			},
		)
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
	check(
		saved.payload?.mimeType === 'multipart/alternative' &&
			(saved.payload.parts ?? []).some((p) => p.mimeType === 'text/html'),
		'draft has an HTML version, so Gmail does not hard-wrap it on send',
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
	) as Draft;
	check(updated.draftId === draft.draftId, 'update-draft');
	check(
		(run('drafts', email) as Draft[]).some(
			(d) => d.draftId === draft.draftId,
		),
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
	(e: unknown) => /not allowed/.test((e as Error).message),
);
check(refused, 'a send call is refused before it reaches Google');
