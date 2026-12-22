// Live test of organizing: labels (list, counts, create, rename, delete,
// suggest), label --add/--remove, archive/unarchive, mark-read/unread,
// star, important, spam, trash, --threads, --query, stdin ids and --dry-run.
// It only ever touches three test messages it inserts itself (messages.insert,
// no labels, never delivered), and a test label it creates; both are removed
// at the end. Usage: node test/end-to-end-organize.ts [account]
import { execFileSync, spawnSync } from 'node:child_process';
import { listAccounts, resolveAccount } from '../src/config/index.ts';
import { gmailRequest } from '../src/api/index.ts';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const cli = new URL(`../bin/unsent.${ext}`, import.meta.url).pathname;
const run = (args: string[], input?: string): unknown =>
	JSON.parse(
		execFileSync('node', [cli, ...args], {
			encoding: 'utf8',
			...(input ? { input } : {}),
		}),
	);
const fails = (args: string[]) =>
	spawnSync('node', [cli, ...args], { encoding: 'utf8' });
const check = (pass: boolean, label: string): void => {
	console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`);
	if (!pass) process.exitCode = 1;
};

const email = process.argv[2] ?? listAccounts()[0]?.email;
if (!email) throw new Error('No linked account to test with.');
const account = resolveAccount(email);
const tag = `gmailclitest${Date.now()}`;
const ids: string[] = [];
let labelName = `${tag}-label`;

const labelsOf = async (id: string) =>
	(
		await gmailRequest<{ labelIds?: string[] }>(
			account,
			`/messages/${id}`,
			{ query: { format: 'minimal' } },
		)
	).labelIds ?? [];
const allHave = async (label: string, yes: boolean) =>
	(await Promise.all(ids.map(labelsOf))).every(
		(l) => l.includes(label) === yes,
	);

try {
	for (let i = 0; i < 3; i++) {
		const raw = Buffer.from(
			[
				`From: Organizer Test <organize@example.com>`,
				`To: ${email}`,
				`Subject: ${tag} #${i}`,
				'',
				`body ${i}`,
			].join('\r\n'),
		).toString('base64url');
		ids.push(
			(
				await gmailRequest<{ id: string }>(account, '/messages', {
					method: 'POST',
					body: { raw, labelIds: [] },
				})
			).id,
		);
	}
	const q = ['--query', `subject:${tag}`];

	const created = run(['label-create', email, labelName]) as {
		created: { id: string };
	};
	check(Boolean(created.created.id), 'label-create makes a label');
	const renamed = `${tag}-renamed`;
	run(['label-rename', email, labelName, renamed]);
	labelName = renamed;
	const user = run(['labels', email, '--user']) as { name: string }[];
	check(
		user.some((l) => l.name === renamed),
		'label-rename renames it; labels --user lists it',
	);

	run(['label', email, ...q, '--add', renamed]);
	check(
		await allHave(created.created.id, true),
		'label --query --add puts the label on every match',
	);
	const counted = run(['labels', email, '--counts']) as {
		name: string;
		messages?: number;
	}[];
	check(
		typeof counted.find((l) => l.name === renamed)?.messages === 'number',
		'labels --counts includes message totals',
	);
	run(['label', email, ...ids, '--remove', renamed]);
	check(
		await allHave(created.created.id, false),
		'label <ids> --remove takes it off',
	);

	run(['unarchive', email, ...ids]);
	check(await allHave('INBOX', true), 'unarchive moves them to the inbox');
	const dry = run(['archive', email, ...q, '--dry-run']) as {
		count: number;
		changed: number;
	};
	check(
		dry.count === 3 && dry.changed === 0 && (await allHave('INBOX', true)),
		'--dry-run counts and changes nothing',
	);
	run(['archive', email, '-'], ids.join('\n'));
	check(await allHave('INBOX', false), 'archive with ids from stdin');

	for (const [on, off, label] of [
		['mark-unread', 'mark-read', 'UNREAD'],
		['star', 'unstar', 'STARRED'],
		['important', 'unimportant', 'IMPORTANT'],
	] as const) {
		run([on, email, ...ids]);
		const yes = await allHave(label, true);
		run([off, email, ...ids]);
		check(yes && (await allHave(label, false)), `${on} / ${off}`);
	}
	run(['spam', email, ...ids]);
	const spammed = await allHave('SPAM', true);
	run(['unspam', email, ...ids]);
	check(spammed && (await allHave('SPAM', false)), 'spam / unspam');

	const thread = (
		await gmailRequest<{ threadId: string }>(
			account,
			`/messages/${ids[0] ?? ''}`,
			{ query: { format: 'minimal' } },
		)
	).threadId;
	run(['star', email, thread, '--threads']);
	check(
		(await labelsOf(ids[0] ?? '')).includes('STARRED'),
		'star --threads stars the thread',
	);
	run(['unstar', email, thread, '--threads']);

	const sug = run(['label-suggest', email, ids[0] ?? '']) as {
		sender: string;
		suggestions: unknown[];
	};
	check(
		sug.sender === 'organize@example.com' && Array.isArray(sug.suggestions),
		'label-suggest reads the sender and returns a ranked list',
	);

	const unknown = fails(['label', email, ...ids, '--add', `${tag}-nope`]);
	check(
		unknown.status !== 0 && /No label/.test(unknown.stderr),
		'an unknown label name is an error, nothing changes',
	);
	const sys = fails(['label-delete', email, 'INBOX']);
	check(
		sys.status !== 0 && /system label/.test(sys.stderr),
		'system labels cannot be deleted',
	);

	run(['trash', email, ...ids]);
	const trashed = await allHave('TRASH', true);
	run(['untrash', email, ...ids]);
	check(trashed && (await allHave('TRASH', false)), 'trash / untrash');

	run(['label-delete', email, labelName]);
	check(
		!(run(['labels', email, '--user']) as { name: string }[]).some(
			(l) => l.name === labelName,
		),
		'label-delete removes the label',
	);
	labelName = '';
} finally {
	for (const id of ids)
		await gmailRequest(account, `/messages/${id}/trash`, {
			method: 'POST',
		}).catch(() => undefined);
	if (labelName)
		spawnSync('node', [cli, 'label-delete', email, labelName], {
			encoding: 'utf8',
		});
	console.log(`cleaned up ${ids.length} test messages`);
}
