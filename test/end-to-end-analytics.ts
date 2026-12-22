// Live test of the analytics commands on a real account: profile, stats,
// top-senders (by address and by domain), size, and their table output.
// Read-only. Usage: node test/end-to-end-analytics.ts [account]
import { execFileSync } from 'node:child_process';
import { listAccounts } from '../src/config/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const run = (args: string[]): unknown =>
	JSON.parse(
		execFileSync('node', [cli, ...args], {
			encoding: 'utf8',
			maxBuffer: 64 << 20,
		}),
	);
const text = (args: string[]): string =>
	execFileSync('node', [cli, ...args], { encoding: 'utf8' });
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};

const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');

const p = run(['profile', email]) as {
	account: string;
	messages: number;
	threads: number;
	historyId: string;
};
check(
	p.account === email &&
		p.messages > 0 &&
		p.threads > 0 &&
		/^\d+$/.test(p.historyId),
	`profile: ${p.messages} messages, ${p.threads} threads`,
);

type Count = { name: string; messages: number; unread: number };
const st = run(['stats', email]) as {
	messages: number;
	system: Record<string, Count>;
	labels: Count[];
};
check(
	st.messages === p.messages &&
		typeof st.system['inbox']?.messages === 'number',
	'stats: totals match the profile, inbox counted',
);
check(
	st.labels.every(
		(l, i, a) => i === 0 || (a[i - 1]?.messages ?? 0) >= l.messages,
	),
	'stats: labels sorted biggest first',
);

type Top = {
	scanned: number;
	senders: { sender: string; messages: number; share: number }[];
};
const top = run([
	'top-senders',
	email,
	'--query',
	'newer_than:90d',
	'--scan',
	'200',
	'--top',
	'5',
]) as Top;
const sum = top.senders.reduce((n, s) => n + s.messages, 0);
check(
	top.scanned > 0 &&
		top.senders.length > 0 &&
		top.senders.length <= 5 &&
		sum <= top.scanned,
	`top-senders: ${top.senders.length} senders from ${top.scanned} messages`,
);
check(
	top.senders.every(
		(s, i, a) => i === 0 || (a[i - 1]?.messages ?? 0) >= s.messages,
	) && top.senders.every((s) => s.sender.includes('@')),
	'top-senders: ranked, by address',
);
const dom = run([
	'top-senders',
	email,
	'--query',
	'newer_than:90d',
	'--scan',
	'200',
	'--by',
	'domain',
]) as Top;
check(
	dom.senders.length > 0 && dom.senders.every((s) => !s.sender.includes('@')),
	'top-senders --by domain groups by domain',
);
const csv = text([
	'top-senders',
	email,
	'--query',
	'newer_than:90d',
	'--scan',
	'100',
	'--top',
	'3',
	'--format',
	'csv',
	'--fields',
	'sender,messages',
])
	.trim()
	.split('\n');
check(
	csv[0] === 'sender,messages' && csv.length >= 2,
	'top-senders --format csv prints the sender table',
);

type Size = {
	scanned: number;
	scannedBytes: number;
	averageSize: string;
	biggest?: { size: string };
	estimatedTotal?: string;
};
const sz = run([
	'size',
	email,
	'--query',
	'newer_than:30d',
	'--scan',
	'100',
]) as Size;
check(
	sz.scanned > 0 &&
		sz.scannedBytes > 0 &&
		/B$/.test(sz.averageSize) &&
		Boolean(sz.biggest),
	`size --query: ${String(sz.scanned)} messages, ${sz.averageSize} average`,
);
const whole = run(['size', email, '--scan', '50']) as Size;
check(
	p.messages > 50 ? Boolean(whole.estimatedTotal) : !whole.estimatedTotal,
	'size of the whole mailbox estimates the total when it read only part',
);
