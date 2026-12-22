// Live test of filters and settings. Makes one test filter (matching a
// made-up sender, so it never touches real mail), exports it, deletes it,
// re-creates it from the file with filters-apply, and removes it again. The
// signature is changed and put back exactly; IMAP/POP only use --dry-run.
// Needs a login with settings access (linked after 21 Dec 2026).
// Usage: node test/end-to-end-settings.ts [account]
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listAccounts } from '../src/config/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const gm = (args: string[]) =>
	spawnSync('node', [cli, ...args], { encoding: 'utf8' });
// Parsed JSON output, failing loudly on a non-zero exit. The caller names the
// shape it expects: run<F[]>([...]).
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
const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');

type F = {
	id?: string;
	criteria: { from?: string };
	action: { addLabels?: string[]; removeLabels?: string[] };
};
const tmp = mkdtempSync(join(tmpdir(), 'gmail-settings-'));
const from = `gmail-cli-test-${String(Date.now())}@example.invalid`;
const mine = (fs: F[]) => fs.filter((f) => f.criteria.from === from);
const before = run<F[]>(['filters', email]);

try {
	const s = run<{
		vacation: { enableAutoReply: boolean };
		imap: { enabled: boolean };
		pop: object;
	}>(['mail-settings', email]);
	check(
		typeof s.vacation.enableAutoReply === 'boolean' &&
			typeof s.imap.enabled === 'boolean' &&
			typeof s.pop === 'object',
		'mail-settings shows vacation, IMAP and POP',
	);
	const dry = run<{ dryRun: boolean }>([
		'filter-create',
		email,
		'--from',
		from,
		'--star',
		'--mark-read',
		'--dry-run',
	]);
	check(
		dry.dryRun && !mine(run<F[]>(['filters', email])).length,
		'filter-create --dry-run makes nothing',
	);
	const fwd = gm([
		'filter-create',
		email,
		'--from',
		from,
		'--forward',
		'x@example.com',
	]);
	check(
		fwd.status !== 0 && fwd.stderr.includes('never sends'),
		'a filter that forwards is refused',
	);
	const made = run<{ created: string }>([
		'filter-create',
		email,
		'--from',
		from,
		'--star',
		'--mark-read',
	]);
	const listed = mine(run<F[]>(['filters', email]));
	check(
		listed.length === 1 &&
			listed[0]?.id === made.created &&
			listed[0].action.addLabels?.includes('STARRED') === true &&
			listed[0].action.removeLabels?.includes('UNREAD') === true,
		'filter-create makes the filter, shown with label names',
	);
	const t = run<{ matches: number }[]>([
		'filter-test',
		email,
		'--id',
		made.created,
	]);
	check(
		t[0]?.matches === 0,
		'filter-test runs its criteria as a search (made-up sender: 0 matches)',
	);
	const xml = gm(['filters', email, '--xml']).stdout;
	check(
		xml.includes(`value='${from}'`) &&
			xml.includes("name='shouldStar' value='true'") &&
			xml.includes("name='shouldMarkAsRead'"),
		"filters --xml writes Gmail's export format",
	);

	const file = join(tmp, 'filters.json');
	writeFileSync(file, JSON.stringify(run<F[]>(['filters', email])));
	const xmlFile = join(tmp, 'filters.xml');
	writeFileSync(xmlFile, xml);
	run(['filter-delete', email, made.created]);
	check(
		!mine(run<F[]>(['filters', email])).length,
		'filter-delete removes it',
	);
	const plan = run<{ dryRun: boolean; create: F[] }>([
		'filters-apply',
		email,
		xmlFile,
		'--dry-run',
	]);
	check(
		plan.create.length === 1 && plan.create[0]?.criteria.from === from,
		'filters-apply --dry-run (from the XML) plans to re-create just that one',
	);
	run(['filters-apply', email, file]);
	check(
		mine(run<F[]>(['filters', email])).length === 1,
		'filters-apply re-creates it from the JSON file',
	);
	check(
		run<{ create: F[] }>(['filters-apply', email, file]).create.length ===
			0,
		'applying the same file again changes nothing',
	);
	writeFileSync(file, JSON.stringify(before));
	const prune = run<{ remove: F[] }>([
		'filters-apply',
		email,
		file,
		'--prune',
		'--dry-run',
	]);
	check(
		prune.remove.length === 1 && prune.remove[0]?.criteria.from === from,
		'--prune plans to remove only what is not in the file',
	);
	run(['filters-apply', email, file, '--prune']);
	check(
		!mine(run<F[]>(['filters', email])).length &&
			run<F[]>(['filters', email]).length === before.length,
		'filters-apply --prune leaves exactly the filters that were there before',
	);

	const sig = run<{ from: string; signature: string }>(['signature', email]);
	const test = `<b>gmail-cli test</b> ${String(Date.now())}`;
	run(['signature', email, '--set', test]);
	const changed = run<{ signature: string }>(['signature', email]).signature;
	run(['signature', email, '--set', sig.signature]);
	check(
		changed === test &&
			run<{ signature: string }>(['signature', email]).signature ===
				sig.signature,
		'signature --set changes it (and it was put back exactly)',
	);
	const im = run<{ dryRun: boolean; would: { enabled: boolean } }>([
		'imap',
		email,
		'on',
		'--dry-run',
	]);
	const po = run<{ dryRun: boolean; would: { accessWindow: string } }>([
		'pop',
		email,
		'off',
		'--dry-run',
	]);
	check(
		im.would.enabled && po.would.accessWindow === 'disabled',
		'imap/pop on|off --dry-run show the change without making it',
	);
	check(
		run<{ changed?: boolean }>(['vacation-off', email, '--dry-run'])
			.changed !== true,
		'vacation-off --dry-run changes nothing',
	);
} finally {
	for (const f of mine(run<F[]>(['filters', email], [])))
		if (f.id) gm(['filter-delete', email, f.id]);
	rmSync(tmp, { recursive: true, force: true });
}
