// Live test of reading several messages, trimming bodies, raw .eml export and
// unlink. Read-only on the real account; unlink runs against a throwaway config
// folder holding a fake login, so no real account is touched.
// Usage: node test/end-to-end-files.ts [account]
import { execFileSync, spawnSync } from 'node:child_process';
import {
	mkdtempSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
	existsSync,
	rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { configDir, listAccounts } from '../src/config/index.ts';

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

const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
const tmp = mkdtempSync(join(tmpdir(), 'gmail-files-'));
try {
	type Row = { id?: string; threadId?: string; body?: string; link?: string };
	const rows = (
		run([
			'search',
			'newer_than:60d',
			'--account',
			email,
			'--max',
			'2',
		]) as Row[]
	).filter((r) => r.id);
	const [a, b] = rows;
	if (!a || !b) throw new Error('Need two recent messages for this test.');

	const two = run([
		'message',
		email,
		a.id ?? '',
		b.id ?? '',
		'--max-body',
		'50',
	]) as Row[];
	check(
		Array.isArray(two) && two.length === 2 && two[0]?.id === a.id,
		'message with two ids returns both, in order',
	);
	check(
		two.every((m) => (m.body ?? '').length <= 90),
		'message --max-body trims each body',
	);

	const thread = run([
		'thread',
		email,
		a.threadId ?? '',
		'--max-body',
		'40',
	]) as { link: string; messages: Row[] };
	check(
		thread.link.endsWith(`#all/${a.threadId ?? ''}`),
		'thread output carries the thread link',
	);
	check(
		thread.messages.every((m) => (m.body ?? '').length <= 80),
		'thread --max-body trims every message',
	);

	const out = join(tmp, 'msg.eml');
	const saved = run(['raw', email, a.id ?? '', '--out', out]) as {
		bytes: number;
	};
	const eml = readFileSync(out, 'utf8');
	check(
		saved.bytes > 200 && /^[\s\S]*\r?\n(From|Subject|Date):/m.test(eml),
		'raw --out saves the message as an .eml file',
	);
	const printed = run(['raw', email, a.id ?? '']) as { eml: string };
	check(printed.eml === eml, 'raw without --out prints the same message');

	// unlink, against a throwaway config folder holding a fake login
	const fake = join(tmp, 'config');
	mkdirSync(join(fake, 'accounts'), { recursive: true });
	writeFileSync(
		join(fake, 'client.json'),
		readFileSync(join(configDir, 'client.json')),
	);
	const fakeLogin = join(fake, 'accounts', 'fake.user@example.com.json');
	writeFileSync(
		fakeLogin,
		JSON.stringify({
			email: 'fake.user@example.com',
			refresh_token: 'not-a-real-token',
		}),
	);
	const gone = run(['unlink', 'fake.user'], { UNSENT_CONFIG_DIR: fake }) as {
		unlinked: string;
		revokedAtGoogle: boolean;
	};
	check(
		gone.unlinked === 'fake.user@example.com' && !existsSync(fakeLogin),
		'unlink deletes the saved login',
	);
	check(
		!gone.revokedAtGoogle,
		'unlink reports Google refusing a fake token (no false success)',
	);
	check(
		listAccounts().some((x) => x.email === email),
		'the real accounts are untouched',
	);
	const none = spawnSync('node', [cli, 'unlink'], {
		encoding: 'utf8',
		env: { ...process.env, UNSENT_CONFIG_DIR: fake },
	});
	check(
		none.status !== 0 && /Usage/.test(none.stderr),
		'unlink with no account prints usage',
	);
} finally {
	rmSync(tmp, { recursive: true, force: true });
}
