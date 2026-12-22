// Live test of watching: `watch` waits for new mail and exits on the first
// match, `--stream` prints each new match as a JSON line, a timeout exits 7,
// mail that was already there is not reported, and push-start / push-stop
// check their input. New mail is made with messages.insert (nothing is sent or
// delivered, and it stays out of the inbox); it is moved to Trash at the end.
// Usage: node test/end-to-end-watch.ts [account]
import { spawn, spawnSync } from 'node:child_process';
import { listAccounts, resolveAccount } from '../src/config/index.ts';
import { gmailRequest } from '../src/api/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
const account = resolveAccount(email);
const tag = `gmail-cli-watch-${Date.now()}`;
const inserted: string[] = [];

async function insert(subject: string): Promise<string> {
	const lines = [
		`From: Watch Test <watch@example.com>`,
		`To: ${email}`,
		`Subject: ${subject}`,
		`Date: ${new Date().toUTCString()}`,
		'',
		'watch test',
	];
	const raw = Buffer.from(lines.join('\r\n')).toString('base64url');
	const m = await gmailRequest<{ id: string }>(account, '/messages', {
		method: 'POST',
		body: { raw, labelIds: [] },
	});
	inserted.push(m.id);
	return m.id;
}

// Start `unsent watch ...` and collect its output and exit code.
function watch(args: string[]) {
	const p = spawn(
		'node',
		[cli, 'watch', ...args, '--account', email ?? '', '--interval', '5s'],
		{ stdio: ['ignore', 'pipe', 'pipe'] },
	);
	let out = '';
	p.stdout.on('data', (d: Buffer) => (out += d.toString()));
	const done = new Promise<number | null>((res) => p.on('close', res));
	return { p, done, out: () => out };
}

try {
	await insert(`${tag} old`); // already there before the watch: must not count
	const w = watch([`subject:${tag}`, '--timeout', '3m']);
	await sleep(9000);
	const id = await insert(`${tag} new`);
	const code = await w.done;
	const got = JSON.parse(w.out()) as { id: string; subject: string }[];
	check(
		code === 0 && got.length === 1 && got[0]?.id === id,
		'watch exits 0 with the new message, not the one already there',
	);

	const s = watch([`subject:${tag}-s`, '--timeout', '3m', '--stream']);
	await sleep(9000);
	const a = await insert(`${tag}-s one`);
	await sleep(12000);
	const b = await insert(`${tag}-s two`);
	for (
		let i = 0;
		i < 60 && s.out().trim().split('\n').filter(Boolean).length < 2;
		i++
	)
		await sleep(1000);
	s.p.kill();
	await s.done;
	const lines = s
		.out()
		.trim()
		.split('\n')
		.filter(Boolean)
		.map((l) => (JSON.parse(l) as { id: string }).id);
	check(
		lines.length === 2 && lines.includes(a) && lines.includes(b),
		'--stream prints each new match as its own JSON line',
	);

	const t = watch([`subject:${tag}-never`, '--timeout', '6s']);
	check(
		(await t.done) === 7 && t.out() === '',
		'a watch that times out exits 7 and prints nothing',
	);
	const bad = spawnSync('node', [cli, 'watch', 'x', '--timeout', 'soon'], {
		encoding: 'utf8',
	});
	check(
		bad.status === 2 && bad.stderr.includes('not a duration'),
		'a bad --timeout is a usage error',
	);
	const noTopic = spawnSync(
		'node',
		[cli, 'push-start', email, '--topic', 'my-topic'],
		{ encoding: 'utf8' },
	);
	check(
		noTopic.status === 2,
		'push-start refuses a topic that is not projects/<p>/topics/<t>',
	);
	const stop = spawnSync('node', [cli, 'push-stop', email], {
		encoding: 'utf8',
	});
	check(
		stop.status === 0 &&
			(JSON.parse(stop.stdout) as { stopped: boolean }).stopped,
		'push-stop works (nothing was set up, so nothing changes)',
	);
} finally {
	for (const id of inserted)
		await gmailRequest(account, `/messages/${id}/trash`, {
			method: 'POST',
		});
	console.log(`cleaned up ${String(inserted.length)} test messages`);
}
