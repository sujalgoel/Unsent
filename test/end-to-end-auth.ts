// Live test of auth and setup. Everything that writes works on a COPY of the
// config in a temp folder (UNSENT_CONFIG_DIR); the real logins are only read.
// Covers: setup (real, empty, --client, refusing to replace a client), moving a
// login to the OS keychain and back, UNSENT_READ_ONLY / UNSENT_ALLOW (CLI and
// MCP), an account linked read-only, and `link --manual` / the browser
// sign-in up to Google's token exchange (with a made-up code, so it fails there).
// Usage: node test/end-to-end-auth.ts [account]
import { spawn, spawnSync } from 'node:child_process';
import {
	copyFileSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { configDir, keychain, listAccounts } from '../src/config/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};
const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');

const tmp = mkdtempSync(join(tmpdir(), 'gmail-auth-'));
const cfg = join(tmp, 'cfg');
const empty = join(tmp, 'empty');
const env = (dir: string, extra: Record<string, string> = {}) => ({
	...process.env,
	UNSENT_CONFIG_DIR: dir,
	UNSENT_NO_CLIPBOARD: '1',
	...extra,
});
const gm = (args: string[], e: NodeJS.ProcessEnv = env(cfg), input?: string) =>
	spawnSync('node', [cli, ...args], {
		encoding: 'utf8',
		env: e,
		...(input ? { input } : {}),
	});
const json = (r: { stdout: string }) =>
	JSON.parse(r.stdout) as Record<string, unknown>;
const accountFile = join(cfg, 'accounts', `${email}.json`);
const writeAccount = (a: object) => {
	writeFileSync(accountFile, JSON.stringify(a));
};

mkdirSync(join(cfg, 'accounts'), { recursive: true });
copyFileSync(join(configDir, 'client.json'), join(cfg, 'client.json'));
copyFileSync(join(configDir, 'accounts', `${email}.json`), accountFile);
const original = JSON.parse(readFileSync(accountFile, 'utf8')) as {
	email: string;
	refresh_token: string;
};

// Start `unsent link ...`, wait for the sign-in link, return it and the process.
async function startLink(args: string[]) {
	const p = spawn('node', [cli, 'link', ...args], {
		env: env(empty),
		stdio: ['pipe', 'pipe', 'pipe'],
	});
	let err = '';
	p.stderr.on('data', (d: Buffer) => (err += d.toString()));
	const done = new Promise<number | null>((res) => p.on('close', res));
	for (let i = 0; i < 100 && !err.includes('state='); i++)
		await new Promise((r) => setTimeout(r, 100));
	const url = new URL(
		/https:\/\/accounts\.google\.com\S+/.exec(err)?.[0] ?? 'http://x',
	);
	return {
		p,
		done,
		err: () => err,
		state: url.searchParams.get('state') ?? '',
		redirect: url.searchParams.get('redirect_uri') ?? '',
		scope: url.searchParams.get('scope') ?? '',
	};
}

try {
	const real = gm(['setup'], { ...process.env, UNSENT_NO_CLIPBOARD: '1' });
	const r = json(real) as {
		ready: boolean;
		accounts: { email: string; ok: boolean }[];
	};
	check(
		real.status === 0 &&
			r.ready &&
			r.accounts.some((a) => a.email === email && a.ok),
		'setup: the real config is ready and the test account works',
	);
	mkdirSync(empty);
	const e1 = json(gm(['setup'], env(empty))) as {
		ready: boolean;
		next: string[];
	};
	check(
		!e1.ready && e1.next.length === 6,
		'setup with nothing set up lists all six steps',
	);
	const e2 = json(
		gm(['setup', '--client', join(cfg, 'client.json')], env(empty)),
	) as { clientJson: { ok: boolean }; next: string[] };
	check(
		e2.clientJson.ok && e2.next[0]?.startsWith('6.') === true,
		'setup --client installs the client file, next step is linking',
	);
	writeFileSync(
		join(tmp, 'other.json'),
		'{"installed":{"client_id":"x","client_secret":"y"}}',
	);
	const e3 = gm(['setup', '--client', join(tmp, 'other.json')], env(empty));
	check(
		e3.status !== 0 && e3.stderr.includes('--force'),
		'setup refuses to replace a client file without --force',
	);

	if (keychain.available()) {
		check(
			json(gm(['token-store', email, 'keychain', '--dry-run'])).dryRun ===
				true && !keychain.read(email),
			'token-store --dry-run changes nothing',
		);
		const k = gm(['token-store', email, 'keychain']);
		const inFile = JSON.parse(readFileSync(accountFile, 'utf8')) as Record<
			string,
			unknown
		>;
		check(
			k.status === 0 &&
				inFile['store'] === 'keychain' &&
				!('refresh_token' in inFile) &&
				keychain.read(email) === original.refresh_token,
			'token-store keychain: token in the keychain, gone from the file',
		);
		check(
			gm(['labels', email, '--user']).status === 0,
			'a login kept in the keychain still works',
		);
		gm(['token-store', email, 'file']);
		const back = JSON.parse(readFileSync(accountFile, 'utf8')) as Record<
			string,
			unknown
		>;
		check(
			back['refresh_token'] === original.refresh_token &&
				!('store' in back) &&
				!keychain.read(email),
			'token-store file: back in the file, keychain item removed',
		);
	} else console.log('SKIP  keychain (none on this machine)');

	const ro = env(cfg, { UNSENT_READ_ONLY: '1' });
	check(
		gm(['archive', email, 'x'], ro).status === 8 &&
			gm(['labels', email], ro).status === 0,
		'UNSENT_READ_ONLY=1 refuses changes (exit 8), reading still works',
	);
	const allow = env(cfg, { UNSENT_ALLOW: 'search,accounts' });
	check(
		gm(['labels', email], allow).status === 8 &&
			gm(['accounts'], allow).status === 0,
		'UNSENT_ALLOW refuses commands not on the list',
	);
	const mcpIn = [
		'{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"archive","arguments":{"args":["' +
			email +
			'","x"]}}}',
		'',
	].join('\n');
	const mcp = gm(['mcp'], ro, mcpIn);
	check(
		/UNSENT_READ_ONLY/.test(mcp.stdout) &&
			/"isError":\s*true/.test(mcp.stdout),
		'MCP honours UNSENT_READ_ONLY too',
	);

	writeAccount({ ...original, scope: 'readonly' });
	const name = `ro-test-${String(Date.now())}`;
	const lc = gm(['label-create', email, name]);
	const labels = json({
		stdout: `{"l":${gm(['labels', email, '--user']).stdout}}`,
	}) as { l: { name: string }[] };
	check(
		lc.status === 8 &&
			lc.stderr.includes('read-only') &&
			!labels.l.some((l) => l.name === name),
		'an account linked read-only refuses to change anything',
	);
	writeAccount(original);

	const m = await startLink(['--manual']);
	check(
		m.scope
			.split(' ')
			.includes('https://www.googleapis.com/auth/gmail.modify') &&
			m.scope.includes('gmail.settings.basic') &&
			!m.scope.includes('contacts') &&
			m.state.length === 32,
		'link --manual prints a sign-in link with a state check',
	);
	m.p.stdin.write(`${m.redirect}/?code=4/made-up&state=wrong\n`);
	check(
		(await m.done) !== 0 && m.err().includes('different sign-in'),
		'a pasted answer from another sign-in is refused',
	);
	const m2 = await startLink(['--manual', '--read-only']);
	m2.p.stdin.write(`${m2.redirect}/?code=4/made-up&state=${m2.state}\n`);
	check(
		(await m2.done) !== 0 &&
			m2.scope.endsWith('gmail.readonly') &&
			m2.err().includes('invalid_grant'),
		'link --manual --read-only: the pasted code reaches Google (refused as made up)',
	);
	const b = await startLink([]);
	const page = await (
		await fetch(`${b.redirect}/?error=<script>x</script>&state=${b.state}`)
	).text();
	check(
		(await b.done) !== 0 &&
			!page.includes('<script>') &&
			page.includes('&#60;script'),
		'browser sign-in: an error in the address is shown escaped, and linking stops',
	);
	check(
		listAccounts().some((a) => a.email === email),
		'the real config was never changed',
	);
} finally {
	keychain.remove(email); // in case a step failed midway; the real login uses its file
	rmSync(tmp, { recursive: true, force: true });
}
