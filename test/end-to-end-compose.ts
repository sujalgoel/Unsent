// Live test of the reply and compose features: reply-all, the stale-thread
// guard, --reply-thread, --dry-run, --quote, --markdown, --from, --forward,
// drafts with no recipient, --body-file - and --eml. It needs a thread with
// several people, so it inserts two test messages straight into the mailbox
// (messages.insert: nothing is sent or delivered, and they stay out of the
// inbox), then deletes every draft it made and moves the test messages to Trash.
// Usage: node test/end-to-end-compose.ts [account]
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listAccounts, resolveAccount } from '../src/config/index.ts';
import { gmailRequest } from '../src/api/index.ts';
import { extractContent, headerValue } from '../src/mail/index.ts';
import type { GmailMessage } from '../src/types/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const run = (args: string[], input?: string): unknown =>
	JSON.parse(
		execFileSync('node', [cli, ...args], {
			encoding: 'utf8',
			...(input ? { input } : {}),
		}),
	);
const fails = (args: string[]) =>
	spawnSync('node', [cli, ...args], { encoding: 'utf8' });
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};

const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
const account = resolveAccount(email);
const tag = `gmail-cli-test-${Date.now()}`;
const tmp = mkdtempSync(join(tmpdir(), 'gmail-compose-'));
const drafts: string[] = [];
const inserted: string[] = [];

// Put a message into the mailbox without sending it.
async function insert(
	lines: string[],
	threadId?: string,
): Promise<{ id: string; threadId: string }> {
	const raw = Buffer.from(lines.join('\r\n')).toString('base64url');
	const m = await gmailRequest<{ id: string; threadId: string }>(
		account,
		'/messages',
		{
			method: 'POST',
			body: { raw, labelIds: [], ...(threadId ? { threadId } : {}) },
		},
	);
	inserted.push(m.id);
	return m;
}
const savedDraft = async (id: string) =>
	(
		await gmailRequest<{ message: GmailMessage }>(
			account,
			`/drafts/${id}`,
			{ query: { format: 'full' } },
		)
	).message;
const keep = (r: unknown) => {
	const id = (r as { draftId?: string }).draftId;
	if (id) drafts.push(id);
	return r as {
		draftId: string;
		to: string;
		cc?: string;
		subject: string;
		dryRun?: boolean;
		saved?: boolean;
	};
};

try {
	const a = await insert([
		`From: Test Sender <sender@example.com>`,
		`To: ${email}`,
		`Cc: "Doe, Alice" <alice@example.com>, bob@example.com, ${email}`,
		`Subject: ${tag}`,
		`Message-ID: <a.${tag}@example.com>`,
		`Date: ${new Date(Date.now() - 3600_000).toUTCString()}`,
		'MIME-Version: 1.0',
		'Content-Type: multipart/mixed; boundary="X"',
		'',
		'--X',
		'Content-Type: text/plain; charset=UTF-8',
		'',
		'Original line one',
		'line two',
		'--X',
		'Content-Type: text/plain; name="orig.txt"',
		'Content-Disposition: attachment; filename="orig.txt"',
		'',
		'attached text',
		'--X--',
	]);

	const all = keep(
		run(['draft', email, '--reply', a.id, '--all', '--dry-run']),
	);
	check(
		all.dryRun === true && all.saved === false,
		'--dry-run saves nothing',
	);
	check(all.to.includes('sender@example.com'), 'reply-all: To is the sender');
	check(
		(all.cc ?? '').includes('alice@example.com') &&
			(all.cc ?? '').includes('bob@example.com') &&
			!(all.cc ?? '').includes(email),
		'reply-all: Cc is everyone else, never me',
	);
	const one = keep(run(['draft', email, '--reply', a.id, '--dry-run']));
	check(!one.cc, 'plain reply leaves Cc empty');

	const b = await insert(
		[
			`From: Carol <carol@example.com>`,
			`To: ${email}`,
			`Subject: Re: ${tag}`,
			`In-Reply-To: <a.${tag}@example.com>`,
			`References: <a.${tag}@example.com>`,
			`Message-ID: <b.${tag}@example.com>`,
			`Date: ${new Date().toUTCString()}`,
			'',
			'Carol wrote this later.',
		],
		a.threadId,
	);
	const stale = fails(['draft', email, '--reply', a.id, '--body', 'x']);
	check(
		stale.status !== 0 &&
			/newer message/.test(stale.stderr) &&
			stale.stderr.includes(b.id),
		'stale guard refuses a reply to an older message',
	);
	check(
		keep(run(['draft', email, '--reply', a.id, '--force', '--dry-run']))
			.saved === false,
		'--force skips the guard',
	);
	const latest = keep(
		run(['draft', email, '--reply-thread', a.threadId, '--dry-run']),
	);
	check(
		latest.to.includes('carol@example.com'),
		'--reply-thread answers the newest message',
	);

	const aliases = run(['aliases', email]) as {
		email: string;
		default: boolean;
		verified: boolean;
	}[];
	check(
		aliases.some((x) => x.default),
		'aliases lists the send-as addresses',
	);
	const alias = aliases.find((x) => !x.default && x.verified)?.email;
	const q = keep(
		run([
			'draft',
			email,
			'--reply',
			b.id,
			'--quote',
			'--markdown',
			'--signature',
			'--body',
			'**Hi** there',
			...(alias ? ['--from', alias] : []),
		]),
	);
	const qm = await savedDraft(q.draftId);
	const qc = extractContent(qm.payload);
	check(
		qc.body.includes('wrote:') &&
			qc.body.includes('> Carol wrote this later.'),
		'--quote adds the original as > lines',
	);
	check(
		qc.html.includes('<strong>Hi</strong>') &&
			qc.html.includes('<blockquote'),
		'--markdown renders the body; the quote is a blockquote',
	);
	if (alias)
		check(
			headerValue(qm, 'From').includes(alias),
			`--from uses the alias (${alias})`,
		);
	const bad = fails([
		'draft',
		email,
		'--to',
		email,
		'--from',
		'nobody@nowhere.example',
		'--body',
		'x',
	]);
	check(
		bad.status !== 0 && /not a verified send-as/.test(bad.stderr),
		'--from refuses an address that is not a verified alias',
	);

	const fw = keep(
		run([
			'draft',
			email,
			'--forward',
			a.id,
			'--to',
			email,
			'--body',
			'fyi',
		]),
	);
	const fm = await savedDraft(fw.draftId);
	const fc = extractContent(fm.payload);
	check(
		fw.subject === `Fwd: ${tag}` &&
			fc.body.includes('Forwarded message') &&
			fc.body.includes('Original line one'),
		'--forward writes the Fwd: subject and the forwarded block',
	);
	check(
		fc.attachments.some((x) => x.filename === 'orig.txt'),
		'--forward carries the original attachment',
	);

	const blank = keep(
		run([
			'draft',
			email,
			'--subject',
			`${tag} no recipient`,
			'--body',
			'later',
		]),
	);
	check(
		headerValue(await savedDraft(blank.draftId), 'To') === '',
		'a draft can be saved with no recipient',
	);

	const piped = keep(
		run(
			[
				'draft',
				email,
				'--to',
				email,
				'--subject',
				`${tag} stdin`,
				'--body-file',
				'-',
			],
			'typed into stdin\n',
		),
	);
	check(
		extractContent((await savedDraft(piped.draftId)).payload).body.includes(
			'typed into stdin',
		),
		'--body-file - reads the body from stdin',
	);

	const emlPath = join(tmp, 'x.eml');
	writeFileSync(
		emlPath,
		[
			`From: ${email}`,
			`To: ${email}`,
			`Subject: ${tag} from eml`,
			'',
			'eml body',
		].join('\r\n'),
	);
	const fromEml = keep(run(['draft', email, '--eml', emlPath]));
	check(
		headerValue(await savedDraft(fromEml.draftId), 'Subject') ===
			`${tag} from eml`,
		'--eml saves the file as a draft',
	);
} finally {
	for (const id of drafts)
		await gmailRequest(account, `/drafts/${id}`, {
			method: 'DELETE',
		}).catch(() => undefined);
	for (const id of inserted)
		await gmailRequest(account, `/messages/${id}/trash`, {
			method: 'POST',
		}).catch(() => undefined);
	rmSync(tmp, { recursive: true, force: true });
	console.log(
		`cleaned up ${drafts.length} drafts and ${inserted.length} test messages`,
	);
}
