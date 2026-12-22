// Live test of backup, export, restore and the search cache, on a small slice
// of the mailbox. Backups go to a temp folder. The incremental test inserts one
// message (messages.insert: never sent or delivered, kept out of the inbox);
// the restore test imports one made-up message under a test label. Both are
// moved to Trash and the test label deleted at the end.
// Usage: node test/end-to-end-backup.ts [account]
import { spawnSync } from 'node:child_process';
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readdirSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listAccounts, resolveAccount } from '../src/config/index.ts';
import { gmailRequest } from '../src/api/index.ts';
import { mbox } from '../src/backup/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const gm = (args: string[]) =>
	spawnSync('node', [cli, ...args], {
		encoding: 'utf8',
		maxBuffer: 64 << 20,
	});
function run<T>(args: string[], fallback?: T): T {
	const r = gm(args);
	if (r.status !== 0) {
		if (fallback !== undefined) return fallback;
		throw new Error(`unsent ${args.join(' ')}: ${r.stderr}`);
	}
	return JSON.parse(r.stdout) as T;
}
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
const account = resolveAccount(email);
const tmp = mkdtempSync(join(tmpdir(), 'gmail-backup-'));
const tag = `gmail-cli-test-${String(Date.now())}`;
const cleanup: string[] = [];
type B = {
	mode: string;
	toDownload: number;
	alreadySaved: number;
	relabeled: number;
	saved?: number;
	estimatedSize?: string;
};

try {
	const dir = join(tmp, 'slice');
	const q = ['--query', 'newer_than:14d', '--max', '12'];
	const dry = run<B & { dryRun: boolean }>([
		'backup',
		email,
		dir,
		...q,
		'--dry-run',
	]);
	check(
		dry.dryRun && dry.toDownload > 0 && /B$/.test(dry.estimatedSize ?? ''),
		`backup --dry-run: ${String(dry.toDownload)} to download, about ${dry.estimatedSize ?? ''}`,
	);
	const first = run<B>(['backup', email, dir, ...q]);
	const files = readdirSync(join(dir, 'messages'));
	const index = JSON.parse(
		readFileSync(join(dir, 'index.json'), 'utf8'),
	) as Record<string, { labelIds: string[] }>;
	check(
		files.length === first.toDownload &&
			Object.keys(index).length === files.length &&
			readFileSync(
				join(dir, 'messages', files[0] ?? ''),
				'utf8',
			).includes('Subject:'),
		`backup saves ${String(files.length)} .eml files with an index of labels`,
	);
	const again = run<B>(['backup', email, dir, ...q]);
	check(
		again.toDownload === 0 && again.alreadySaved === files.length,
		'running it again downloads nothing new',
	);
	rmSync(join(dir, 'messages', files[0] ?? ''));
	check(
		run<B>(['backup', email, dir, ...q]).toDownload === 1,
		'a missing file is downloaded again (a stopped backup resumes)',
	);
	const wrong = gm(['backup', email, dir, '--query', 'other']);
	check(
		wrong.status !== 0 && wrong.stderr.includes('Use another folder'),
		'a folder belongs to one search',
	);

	// Incremental: a whole-mailbox backup that has "already run" up to now.
	const inc = join(tmp, 'whole');
	mkdirSync(join(inc, 'messages'), { recursive: true });
	const { historyId } = await gmailRequest<{ historyId: string }>(
		account,
		'/profile',
	);
	writeFileSync(
		join(inc, 'state.json'),
		JSON.stringify({ account: email, query: '', historyId }),
	);
	const raw = Buffer.from(
		[
			`From: Backup Test <b@example.com>`,
			`To: ${email}`,
			`Subject: ${tag}`,
			`Message-ID: <${tag}@example.com>`,
			'',
			'backup test',
		].join('\r\n'),
	).toString('base64url');
	const ins = await gmailRequest<{ id: string }>(account, '/messages', {
		method: 'POST',
		body: { raw, labelIds: [] },
	});
	cleanup.push(ins.id);
	const step = run<B>(['backup', email, inc]);
	check(
		step.mode === 'incremental' &&
			existsSync(join(inc, 'messages', `${ins.id}.eml`)),
		'a whole-mailbox backup that ran before only fetches what history says is new',
	);
	await gmailRequest(account, `/messages/${ins.id}/modify`, {
		method: 'POST',
		body: { addLabelIds: ['STARRED'] },
	});
	const relabel = run<B>(['backup', email, inc]);
	const incIndex = JSON.parse(
		readFileSync(join(inc, 'index.json'), 'utf8'),
	) as Record<string, { labelIds: string[] }>;
	check(
		relabel.relabeled >= 1 &&
			incIndex[ins.id]?.labelIds.includes('STARRED') === true,
		'label changes in Gmail update the backup index',
	);

	const mb = join(tmp, 'out.mbox');
	const ex = run<{ messages: number }>([
		'export',
		email,
		'--query',
		`subject:${tag}`,
		'--mbox',
		mb,
	]);
	const back = mbox.read(readFileSync(mb, 'utf8'));
	check(
		ex.messages === 1 &&
			back.length === 1 &&
			back[0]?.toString().includes(`Subject: ${tag}`) === true,
		'export --mbox writes an mbox that reads back',
	);
	check(
		gm(['export', email, '--query', `subject:${tag}`, '--mbox', mb])
			.status !== 0,
		'export never overwrites an existing mbox',
	);
	const emlDir = join(tmp, 'eml');
	run([
		'export',
		email,
		'--query',
		'newer_than:14d',
		'--max',
		'3',
		'--eml',
		emlDir,
	]);
	check(
		readdirSync(emlDir).filter((f) => f.endsWith('.eml')).length === 3,
		'export --eml writes one file per message',
	);

	const src = join(tmp, 'restore');
	mkdirSync(src);
	writeFileSync(
		join(src, 'a.eml'),
		[
			`From: Restore Test <r@example.com>`,
			`To: ${email}`,
			`Subject: ${tag} restore`,
			`Date: Mon, 1 Jan 2024 10:00:00 +0000`,
			`Message-ID: <${tag}-r@example.com>`,
			'',
			'restore test',
		].join('\r\n'),
	);
	const label = `${tag}-restored`;
	check(
		run<{ dryRun: boolean; messages: number }>([
			'restore',
			email,
			src,
			'--label',
			label,
			'--dry-run',
		]).messages === 1,
		'restore --dry-run counts the messages',
	);
	const rs = run<{ restored: number; ids: string[] }>([
		'restore',
		email,
		src,
		'--label',
		label,
	]);
	cleanup.push(...rs.ids);
	const got = await gmailRequest<{
		labelIds?: string[];
		internalDate: string;
	}>(account, `/messages/${rs.ids[0] ?? 'x'}`, {
		query: { format: 'minimal' },
	});
	check(
		rs.restored === 1 &&
			!got.labelIds?.includes('INBOX') &&
			new Date(Number(got.internalDate)).getUTCFullYear() === 2024,
		'restore imports it under the label, out of the inbox, with its original date',
	);
	await sleep(5000); // let search catch up with the import
	const twice = run<{ restored: number; alreadyThere: number }>([
		'restore',
		email,
		src,
		'--label',
		label,
	]);
	check(
		twice.restored === 0 && twice.alreadyThere === 1,
		'restoring again adds nothing (same Message-ID is already there)',
	);

	const t0 = Date.now();
	const s1 = gm([
		'search',
		'newer_than:7d',
		'--account',
		email,
		'--max',
		'5',
		'--cache',
		'5m',
	]).stdout;
	const t1 = Date.now();
	const s2 = gm([
		'search',
		'newer_than:7d',
		'--account',
		email,
		'--max',
		'5',
		'--cache',
		'5m',
	]).stdout;
	check(
		s1 === s2 && Date.now() - t1 < t1 - t0,
		'search --cache gives the same result, faster, the second time',
	);
	check(
		run<{ cleared: number }>(['cache-clear']).cleared >= 1,
		'cache-clear empties the cache',
	);
} finally {
	for (const id of cleanup)
		await gmailRequest(account, `/messages/${id}/trash`, {
			method: 'POST',
		}).catch(() => undefined);
	const labels = await gmailRequest<{
		labels: { id: string; name: string }[];
	}>(account, '/labels');
	for (const l of labels.labels.filter((x) => x.name.startsWith(tag)))
		await gmailRequest(account, `/labels/${l.id}`, { method: 'DELETE' });
	rmSync(tmp, { recursive: true, force: true });
	console.log(`cleaned up ${String(cleanup.length)} test messages`);
}
