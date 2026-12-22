// Live test of notmuch-sync: one inserted test message (never sent or
// delivered, kept out of the inbox) and one test label, synced both ways
// through a maildir in a temp folder. Cleaned up at the end. Skips when
// notmuch isn't installed. Usage: node test/end-to-end-notmuch.ts [account]
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listAccounts, resolveAccount } from '../src/config/index.ts';
import { gmailRequest } from '../src/api/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};
const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
if (spawnSync('notmuch', ['--version']).status !== 0) {
	console.log('SKIP  notmuch-sync (notmuch not installed)');
	process.exit(0);
}
const account = resolveAccount(email);
const tag = `gmail-cli-nm-${String(Date.now())}`;
const tmp = mkdtempSync(join(tmpdir(), 'gmail-notmuch-'));
const maildir = join(tmp, 'mail');
const nmEnv = {
	...process.env,
	NOTMUCH_CONFIG: join(maildir, '.notmuch-config'),
};
const tagsOf = () =>
	spawnSync('notmuch', ['search', '--output=tags', `id:${tag}@example.com`], {
		encoding: 'utf8',
		env: nmEnv,
	})
		.stdout.trim()
		.split('\n')
		.filter(Boolean);
const sync = () => {
	const r = spawnSync(
		'node',
		[cli, 'notmuch-sync', email, maildir, '--query', `subject:${tag}`],
		{ encoding: 'utf8' },
	);
	if (r.status !== 0) throw new Error(r.stderr);
	return JSON.parse(r.stdout) as {
		pushed: number;
		downloaded: number;
		retagged: number;
	};
};
const labelsOf = async (id: string) =>
	(
		await gmailRequest<{ labelIds?: string[] }>(
			account,
			`/messages/${id}`,
			{ query: { format: 'minimal' } },
		)
	).labelIds ?? [];

const label = await gmailRequest<{ id: string }>(account, '/labels', {
	method: 'POST',
	body: { name: tag },
});
const raw = Buffer.from(
	[
		`From: Notmuch Test <n@example.com>`,
		`To: ${email}`,
		`Subject: ${tag}`,
		`Message-ID: <${tag}@example.com>`,
		'',
		'notmuch test',
	].join('\r\n'),
).toString('base64url');
const msg = await gmailRequest<{ id: string }>(account, '/messages', {
	method: 'POST',
	body: { raw, labelIds: ['STARRED'] },
});
try {
	const first = sync();
	check(
		first.downloaded === 1 &&
			existsSync(join(maildir, 'cur', `${msg.id}:2,`)),
		'notmuch-sync downloads the message into the maildir',
	);
	check(
		tagsOf().includes('flagged'),
		'Gmail labels become notmuch tags (starred → flagged)',
	);
	spawnSync(
		'notmuch',
		['tag', `+${tag}`, '-flagged', '--', `id:${tag}@example.com`],
		{ env: nmEnv },
	);
	const second = sync();
	const after = await labelsOf(msg.id);
	check(
		second.pushed === 1 &&
			after.includes(label.id) &&
			!after.includes('STARRED'),
		'tags changed in notmuch go back to Gmail as labels',
	);
	await gmailRequest(account, `/messages/${msg.id}/modify`, {
		method: 'POST',
		body: { addLabelIds: ['UNREAD'], removeLabelIds: [label.id] },
	});
	const third = sync();
	const tags = tagsOf();
	check(
		third.pushed === 0 &&
			third.downloaded === 0 &&
			tags.includes('unread') &&
			!tags.includes(tag),
		'label changes in Gmail come down as tag changes',
	);
	check(sync().pushed === 0, 'a sync with nothing changed changes nothing');
} finally {
	await gmailRequest(account, `/messages/${msg.id}/trash`, {
		method: 'POST',
	});
	await gmailRequest(account, `/labels/${label.id}`, { method: 'DELETE' });
	rmSync(tmp, { recursive: true, force: true });
}
