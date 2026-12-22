// Live test of Gmail push through Pub/Sub. Needs a topic Gmail can publish to
// and a pull subscription on it, both in the OAuth client's Cloud project, and
// the gcloud CLI signed in to that project:
//   UNSENT_TEST_TOPIC=projects/<p>/topics/<t> UNSENT_TEST_SUB=<subscription>
// Skips without them. Starts push, inserts one test message (never sent or
// delivered, kept out of the inbox), checks the notification arrives, stops
// push and moves the message to Trash. Usage: node test/end-to-end-push.ts [account]
import { spawnSync } from 'node:child_process';
import { listAccounts, resolveAccount } from '../src/config/index.ts';
import { gmailRequest } from '../src/api/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};
const email = process.argv[2] ?? listAccounts()[0]?.email;
const topic = process.env['UNSENT_TEST_TOPIC'];
const sub = process.env['UNSENT_TEST_SUB'];
if (
	!email ||
	!topic ||
	!sub ||
	spawnSync('gcloud', ['--version']).status !== 0
) {
	console.log(
		'SKIP  push (set UNSENT_TEST_TOPIC and UNSENT_TEST_SUB, with gcloud signed in)',
	);
	process.exit(0);
}
const account = resolveAccount(email);
const gm = (args: string[]) =>
	spawnSync('node', [cli, ...args], { encoding: 'utf8' });
// Notifications waiting on the subscription, acknowledged as they're read.
function pull(): { emailAddress: string; historyId: number | string }[] {
	const r = spawnSync(
		'gcloud',
		[
			'pubsub',
			'subscriptions',
			'pull',
			sub ?? '',
			'--auto-ack',
			'--limit=20',
			'--format=json',
		],
		{ encoding: 'utf8' },
	);
	const items = JSON.parse(r.stdout || '[]') as {
		message: { data: string };
	}[];
	return items.map(
		(i) =>
			JSON.parse(Buffer.from(i.message.data, 'base64').toString()) as {
				emailAddress: string;
				historyId: number | string; // a number in practice; compare as one
			},
	);
}

pull(); // drop anything left over from an earlier run
let inserted = '';
try {
	const start = gm(['push-start', email, '--topic', topic]);
	const s = JSON.parse(start.stdout || '{}') as {
		historyId?: string;
		expires?: string;
	};
	check(
		start.status === 0 &&
			Boolean(s.historyId) &&
			Date.parse(s.expires ?? '') > Date.now() + 6 * 86_400_000,
		'push-start registers the topic (expires in about 7 days)',
	);
	const raw = Buffer.from(
		[
			`From: Push Test <p@example.com>`,
			`To: ${email}`,
			`Subject: gmail-cli-push-${String(Date.now())}`,
			'',
			'push test',
		].join('\r\n'),
	).toString('base64url');
	inserted = (
		await gmailRequest<{ id: string }>(account, '/messages', {
			method: 'POST',
			body: { raw, labelIds: [] },
		})
	).id;
	let got: { emailAddress: string; historyId: number | string }[] = [];
	for (let i = 0; i < 12 && !got.length; i++) {
		await new Promise((r) => setTimeout(r, 5000));
		got = pull().filter((n) => n.emailAddress === email);
	}
	check(
		got.length > 0 &&
			got.every((n) => Number(n.historyId) >= Number(s.historyId)),
		`a change in the mailbox arrives on the topic (${String(got.length)} notification(s))`,
	);
	const stop = gm(['push-stop', email]);
	check(stop.status === 0, 'push-stop ends it');
	const bad = gm(['push-start', email, '--topic', `${topic}-does-not-exist`]);
	check(
		bad.status !== 0 && /404|not found|exist|topic/i.test(bad.stderr),
		'a topic that does not exist is an error from Google',
	);
	const wrong = gm([
		'push-start',
		email,
		'--topic',
		topic,
		'--label',
		'gmail-cli-no-such-label',
	]);
	check(
		wrong.status === 4,
		'an unknown --label fails before anything is registered',
	);
} finally {
	if (inserted)
		await gmailRequest(account, `/messages/${inserted}/trash`, {
			method: 'POST',
		});
	gm(['push-stop', email]);
}
