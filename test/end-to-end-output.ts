// Live test of output and scripting: every --format on a real search, --fields,
// --safe, exit codes, --dry-run, schema, shell completion scripts (checked by
// the real shells), the MCP server over stdio, and the interactive shell.
// Read-only on the real account. Usage: node test/end-to-end-output.ts [account]
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import {
	mkdtempSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
	rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { configDir, listAccounts } from '../src/config/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/gmail.${ext}`, import.meta.url).pathname;
const out = (
	args: string[],
	env: Record<string, string> = {},
	input?: string,
) =>
	execFileSync('node', [cli, ...args], {
		encoding: 'utf8',
		env: { ...process.env, ...env },
		...(input ? { input } : {}),
	});
const status = (args: string[], env: Record<string, string> = {}) =>
	spawnSync('node', [cli, ...args], {
		encoding: 'utf8',
		env: { ...process.env, ...env },
	}).status;
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};
const has = (bin: string) =>
	spawnSync('sh', ['-c', `command -v ${bin}`]).status === 0;

const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
const s = ['search', 'newer_than:60d', '--account', email, '--max', '3'];
const tmp = mkdtempSync(join(tmpdir(), 'gmail-output-'));

try {
	const json = (JSON.parse(out(s)) as { id?: string }[]).filter((r) => r.id);
	const csv = out([...s, '--format', 'csv', '--fields', 'id,from,subject'])
		.trim()
		.split('\n');
	check(
		csv[0] === 'id,from,subject' && csv.length >= json.length + 1,
		'--format csv has a header and a row per message',
	);
	const tsv = out([...s, '--format', 'tsv', '--fields', 'id,subject'])
		.trim()
		.split('\n');
	check(
		tsv.slice(1).every((l) => l.split('\t').length === 2),
		'--format tsv keeps one cell per field',
	);
	const nd = out([...s, '--format', 'ndjson', '--fields', 'id'])
		.trim()
		.split('\n');
	check(
		nd.every(
			(l) =>
				typeof (JSON.parse(l) as { id?: unknown }).id === 'string' ||
				'id' in (JSON.parse(l) as object),
		),
		'--format ndjson is one JSON object per line',
	);
	const yaml = out([...s, '--format', 'yaml']);
	check(
		/^- account: /m.test(yaml) && /\n {2}subject: /.test(yaml),
		'--format yaml prints a list of mappings',
	);
	check(
		/^── /m.test(out([...s, '--text'])),
		'--text still prints readable message blocks',
	);
	const picked = JSON.parse(out([...s, '--fields', 'id,link'])) as Record<
		string,
		unknown
	>[];
	check(
		picked.every((r) => Object.keys(r).join() === 'id,link'),
		'--fields keeps just those fields',
	);
	const safe = (
		JSON.parse(out([...s, '--body', '--max-body', '50', '--safe'])) as {
			body?: string;
			untrusted?: boolean;
		}[]
	).filter((r) => r.body);
	check(
		safe.length > 0 &&
			safe.every(
				(r) =>
					r.untrusted &&
					r.body?.startsWith('<<<UNTRUSTED EMAIL CONTENT'),
			),
		'--safe wraps email text and marks it untrusted',
	);

	check(
		status(['nonsense']) === 2 &&
			status(['raw', email]) === 2 &&
			status(s.concat(['--format', 'xml'])) === 2,
		'usage mistakes exit 2',
	);
	check(
		status(['message', email, '18f0000000000000']) === 4,
		'a missing message exits 4',
	);
	const fake = join(tmp, 'cfg');
	mkdirSync(join(fake, 'accounts'), { recursive: true });
	writeFileSync(
		join(fake, 'client.json'),
		readFileSync(join(configDir, 'client.json')),
	);
	writeFileSync(
		join(fake, 'accounts', 'x@example.com.json'),
		JSON.stringify({ email: 'x@example.com', refresh_token: 'bad' }),
	);
	check(
		status(['labels', 'x@example.com'], { GMAIL_CONFIG_DIR: fake }) === 3,
		'a dead login exits 3',
	);

	const dry = JSON.parse(
		out(['label-create', email, `dry-${Date.now()}`, '--dry-run']),
	) as { dryRun?: boolean; wouldCreate?: string };
	const after = JSON.parse(out(['labels', email, '--user'])) as {
		name: string;
	}[];
	check(
		dry.dryRun === true && !after.some((l) => l.name === dry.wouldCreate),
		'label-create --dry-run creates nothing',
	);

	const schema = JSON.parse(out(['schema'])) as {
		sends: boolean;
		commands: { name: string }[];
	};
	check(
		!schema.sends &&
			schema.commands.some((c) => c.name === 'mark-read') &&
			!schema.commands.some((c) => /(^|-)send($|-)/.test(c.name)),
		'schema lists every command, and no send',
	);
	for (const sh of ['zsh', 'bash', 'fish'] as const) {
		const file = join(tmp, `c.${sh}`);
		writeFileSync(file, out(['completion', sh]));
		if (has(sh))
			check(
				spawnSync(sh, ['-n', file]).status === 0,
				`completion ${sh} script passes ${sh} -n`,
			);
		else console.log(`SKIP  completion ${sh} (${sh} not installed)`);
	}
} finally {
	rmSync(tmp, { recursive: true, force: true });
}

// The MCP server: initialize, list tools, call two of them, then close.
const mcp = spawn('node', [cli, 'mcp'], { stdio: ['pipe', 'pipe', 'inherit'] });
const replies: Record<string, unknown>[] = [];
let buf = '';
mcp.stdout.on('data', (d: Buffer) => {
	buf += d.toString();
	for (let i = buf.indexOf('\n'); i >= 0; i = buf.indexOf('\n')) {
		replies.push(JSON.parse(buf.slice(0, i)) as Record<string, unknown>);
		buf = buf.slice(i + 1);
	}
});
const sendMcp = (id: number, method: string, params: object = {}) =>
	mcp.stdin.write(
		`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`,
	);
sendMcp(1, 'initialize', {
	protocolVersion: '2025-06-18',
	capabilities: {},
	clientInfo: { name: 'test', version: '1' },
});
mcp.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
sendMcp(2, 'tools/list');
sendMcp(3, 'tools/call', { name: 'accounts', arguments: {} });
sendMcp(4, 'tools/call', {
	name: 'search',
	arguments: {
		args: ['newer_than:60d'],
		account: email,
		max: '2',
		body: true,
	},
});
const done = await new Promise<boolean>((res) => {
	const t = setTimeout(() => {
		res(false);
	}, 60000);
	const poll = setInterval(() => {
		if (replies.length >= 4) {
			clearInterval(poll);
			clearTimeout(t);
			res(true);
		}
	}, 100);
});
mcp.stdin.end();
const byId = (id: number) =>
	replies.find((r) => r['id'] === id) as
		{ result?: Record<string, unknown> } | undefined;
const text = (id: number) =>
	(byId(id)?.result?.['content'] as { text: string }[] | undefined)?.[0]
		?.text ?? '';
check(
	done &&
		(byId(1)?.result?.['serverInfo'] as { name?: string } | undefined)
			?.name === 'gmail-cli',
	'mcp: initialize answers with the server info',
);
check(
	((byId(2)?.result?.['tools'] as unknown[] | undefined) ?? []).length > 30,
	'mcp: tools/list offers the commands as tools',
);
check(text(3).includes(email), 'mcp: accounts tool lists the linked accounts');
check(
	text(4).includes('UNTRUSTED EMAIL CONTENT') &&
		text(4).includes('"untrusted": true'),
	'mcp: search results come back with email text marked untrusted',
);
check(
	replies.length === 4,
	'mcp: the notification got no reply, and nothing else was written to stdout',
);

// The interactive shell, fed from a pipe.
const sh = out(
	['shell'],
	{},
	`accounts --format tsv --fields email\nsearch "unclosed\nexit\n`,
);
check(sh.includes(email), 'shell runs typed commands');
