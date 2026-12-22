// End-to-end test of the `unsent` command against a real linked account.
// Creates ONE reply draft addressed to the account itself, with attachments,
// checks it joined the right thread with the right headers, edits it in place
// (adding and removing files), then deletes it with delete-draft (and again
// directly if anything failed first). It never sends.
// Usage: npm run test:live -- [account]
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listAccounts, resolveAccount } from '../src/config/index.ts';
import { gmailRequest } from '../src/api/index.ts';
import { headerValue, extractContent } from '../src/mail/index.ts';
import type { GmailMessage, MessageSummary } from '../src/types/index.ts';

// Run the CLI the same way this file runs: from source (.ts) or built (.js).
const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const run = (...args: string[]): unknown =>
	JSON.parse(execFileSync('node', [cli, ...args], { encoding: 'utf8' }));
const fails = (...args: string[]): boolean =>
	spawnSync('node', [cli, ...args], { encoding: 'utf8' }).status !== 0;
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};

const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with. Run unsent link.');
const account = resolveAccount(email);

const help = spawnSync('node', [cli], { encoding: 'utf8' }).stderr;
check(help.includes('unsent draft'), 'help lists the commands');
check(!/^\s*unsent send/m.test(help), 'help has no send command');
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

// Test files: a text file, binary bytes (every value 0-255) and a non-ASCII name.
const dir = mkdtempSync(join(tmpdir(), 'gmail-test-'));
const bodyFile = join(dir, 'body.txt');
writeFileSync(bodyFile, 'gmail self-test, "quotes" and\nnew lines.');
const fileA = join(dir, 'notes.txt');
writeFileSync(fileA, 'attachment A');
const bytes = Buffer.from(Array.from({ length: 256 }, (_, i) => i));
const fileB = join(dir, 'bytes.bin');
writeFileSync(fileB, bytes);
const fileC = join(dir, 'résumé.pdf');
writeFileSync(fileC, '%PDF-1.4 test');

type Draft = {
	draftId: string;
	threadId?: string;
	inThread?: boolean;
	attachments?: string[];
};
// The saved draft, its text and its attachments, as Gmail stores them.
const saved = async () => {
	const { message } = await gmailRequest<{ message: GmailMessage }>(
		account,
		`/drafts/${draft.draftId}`,
		{ query: { format: 'full' } },
	);
	return { message, ...extractContent(message.payload) };
};
const names = (list: { filename: string }[]): string =>
	list.map((a) => a.filename).join(',');

const draft = run(
	'draft',
	email,
	'--reply',
	target.id,
	'--to',
	email,
	'--body-file',
	bodyFile,
	'--attach',
	fileA,
	'--attach',
	fileB,
) as Draft;
let deleted = false;
try {
	check(
		Boolean(draft.inThread) && draft.threadId === target.threadId,
		`draft joined thread ${draft.threadId}`,
	);
	const first = await saved();
	const subject = headerValue(first.message, 'Subject');
	check(
		headerValue(first.message, 'In-Reply-To') !== '' &&
			/^Re: /i.test(subject),
		`threading headers set (subject "${subject}")`,
	);
	check(
		headerValue(first.message, 'To') === email,
		'addressed only to the account',
	);
	check(
		first.body.includes('"quotes" and\nnew lines'),
		'body kept quotes and new lines',
	);
	check(
		first.html.includes('<br>'),
		'draft has an HTML version (no hard wrap on send)',
	);
	check(
		names(first.attachments) === 'notes.txt,bytes.bin',
		`attached: ${names(first.attachments)}`,
	);
	const binary = first.attachments.find((a) => a.filename === 'bytes.bin');
	const got = await gmailRequest<{ data: string }>(
		account,
		`/messages/${first.message.id}/attachments/${binary?.attachmentId ?? ''}`,
	);
	check(
		Buffer.from(got.data, 'base64url').equals(bytes),
		'binary attachment arrives byte for byte',
	);

	const edited = run(
		'update-draft',
		email,
		draft.draftId,
		'--attach',
		fileC,
		'--remove-attach',
		'notes.txt',
	) as Draft;
	const second = await saved();
	check(
		edited.draftId === draft.draftId,
		'update-draft edits the same draft',
	);
	check(
		names(second.attachments) === 'bytes.bin,résumé.pdf',
		`add + remove attachment: ${names(second.attachments)}`,
	);
	check(
		second.body.includes('"quotes" and\nnew lines') &&
			headerValue(second.message, 'In-Reply-To') !== '' &&
			second.message.threadId === target.threadId,
		'body, reply headers and thread kept when not passed',
	);

	// draft-show and downloading every attachment of the draft's message
	const shown = run('draft-show', email, draft.draftId) as {
		attachments: { filename: string }[];
		link: string;
		messageId: string;
	};
	check(
		names(shown.attachments) === 'bytes.bin,résumé.pdf' &&
			shown.link.includes('#all/'),
		'draft-show lists the attachments and a thread link',
	);
	const outDir = join(dir, 'out');
	const all = run('attachments', email, shown.messageId, outDir) as {
		files: { saved: string }[];
	};
	check(
		all.files.length === 2 &&
			readFileSync(join(outDir, 'bytes.bin')).equals(bytes),
		'attachments downloads every file, byte for byte',
	);
	const pdfOnly = run(
		'attachments',
		email,
		shown.messageId,
		join(dir, 'pdf'),
		'--match',
		'*.PDF',
	) as {
		files: { saved: string }[];
	};
	check(
		pdfOnly.files.length === 1 &&
			pdfOnly.files[0]?.saved.endsWith('résumé.pdf') === true,
		'attachments --match keeps only matching names (case-insensitive)',
	);
	const again = run('attachments', email, shown.messageId, outDir) as {
		files: { saved: string }[];
	};
	check(
		again.files.some((f) => f.saved.endsWith('bytes (2).bin')),
		'a second download does not overwrite the first',
	);

	run('update-draft', email, draft.draftId, '--body', 'updated text');
	const third = await saved();
	check(
		third.body === 'updated text' &&
			names(third.attachments) === 'bytes.bin,résumé.pdf',
		'new body, attachments kept',
	);
	check(
		fails(
			'update-draft',
			email,
			draft.draftId,
			'--remove-attach',
			'nope.txt',
		),
		'removing a file the draft does not have is an error',
	);
	check(
		fails('update-draft', email, draft.draftId, '--reply', target.id),
		'moving a draft to another thread is an error',
	);
	check(
		(run('drafts', email) as Draft[]).some(
			(d) =>
				d.draftId === draft.draftId &&
				d.attachments?.join(',') === 'bytes.bin,résumé.pdf',
		),
		'drafts lists it with its attachments',
	);
	const removed = run('delete-draft', email, draft.draftId) as {
		deleted: string;
	};
	deleted = removed.deleted === draft.draftId;
	check(deleted, 'delete-draft');
} finally {
	if (!deleted)
		await gmailRequest(account, `/drafts/${draft.draftId}`, {
			method: 'DELETE',
		});
	rmSync(dir, { recursive: true, force: true });
}
const gone = await gmailRequest(account, `/drafts/${draft.draftId}`).then(
	() => false,
	() => true,
);
check(gone, 'test draft is gone');
const refused = await gmailRequest(account, '/messages/send', {
	method: 'POST',
	body: {},
}).then(
	() => false,
	(e: unknown) => /not allowed/.test((e as Error).message),
);
check(refused, 'a send call is refused before it reaches Google');
