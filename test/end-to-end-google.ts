// Live test of contacts and calendar. Needs a login made with
// `unsent link <account> --with contacts,calendar`; skips what it lacks. Adds
// one test event a year ahead on the primary calendar (no guests, no email)
// and deletes it. Usage: node test/end-to-end-google.ts [account]
import { spawnSync } from 'node:child_process';
import { listAccounts, resolveAccount } from '../src/config/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
function run<T>(args: string[], fallback?: T): T {
	const r = spawnSync('node', [cli, ...args], { encoding: 'utf8' });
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
const extras = resolveAccount(email).extras ?? [];

if (extras.includes('contacts')) {
	const c = run<{ contacts: { name: string; emails: string[] }[] }>([
		'contacts',
		email,
		'a',
	]);
	check(
		c.contacts.length > 0 &&
			c.contacts.every((x) => x.emails.every((e) => e.includes('@'))),
		`contacts finds people with addresses (${String(c.contacts.length)})`,
	);
} else console.log('SKIP  contacts (link with --with contacts)');

if (extras.includes('calendar')) {
	const cals = run<{ calendars: { primary: boolean }[] }>([
		'calendars',
		email,
	]);
	check(
		cals.calendars.some((c) => c.primary),
		'calendars lists the primary calendar',
	);
	const day = new Date(Date.now() + 365 * 86_400_000)
		.toISOString()
		.slice(0, 10);
	const title = `gmail-cli-test-${String(Date.now())}`;
	const added = run<{ added: { id: string; start: string; guests: number } }>(
		['event-add', email, '--title', title, '--start', day],
	);
	check(
		added.added.start === day && added.added.guests === 0,
		'event-add makes an all-day event with no guests',
	);
	const found = run<{ events: { id: string }[] }>([
		'events',
		email,
		'--days',
		'370',
		'--query',
		title,
	]);
	check(
		found.events.some((e) => e.id === added.added.id),
		'events finds it',
	);
	run(['event-delete', email, added.added.id]);
	const after = run<{ events: { id: string }[] }>([
		'events',
		email,
		'--days',
		'370',
		'--query',
		title,
	]);
	check(
		!after.events.some((e) => e.id === added.added.id),
		'event-delete removes it',
	);
} else console.log('SKIP  calendar (link with --with calendar)');
