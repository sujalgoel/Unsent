#!/usr/bin/env node
// gmail: the Gmail REST API from the command line, across every linked account.
// Read + draft only. No send command exists, and lib.gmail() refuses any /send path.
// Output is JSON for scripts and other tools; add --text for a readable view.
//
//   gmail accounts
//   gmail search "<gmail query>" [--account work] [--max 15]         (no --account = all accounts)
//   gmail thread <account> <threadId>
//   gmail message <account> <messageId>
//   gmail attachment <account> <messageId> <attachmentId> <filename> <dir>
//   gmail draft <account> --to a@b.com [--cc ..] [--bcc ..] --subject "..." --body-file draft.txt
//   gmail draft <account> --reply <messageId> --body-file draft.txt   (joins that thread)
//   gmail update-draft <account> <draftId> [same flags as draft]
//   gmail drafts <account> [--max 15]
//   gmail link [email-hint]                                           (add an account, opens Google sign-in)
//
// Bodies come from a file (--body-file) or --body "..."; a file keeps quotes and
// newlines intact. Accounts can be named by a unique part of the address: "work", "personal".
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import * as L from './lib.mjs';

const argv = process.argv.slice(2);
const flags = {};
const pos = [];
for (let i = 0; i < argv.length; i++) {
	const a = argv[i];
	if (a.startsWith('--')) {
		const k = a.slice(2);
		const v =
			argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
		flags[k] = v;
	} else pos.push(a);
}
const [cmd, ...rest] = pos;
const asText = Boolean(flags.text);

function print(out) {
	if (!asText) return console.log(JSON.stringify(out, null, 1));
	const one = (m) =>
		[
			`── ${m.account ?? ''}  ${m.date ?? ''}`,
			`From: ${m.from ?? ''}`,
			`To:   ${m.to ?? ''}`,
			m.cc ? `Cc:   ${m.cc}` : null,
			`Subj: ${m.subject ?? ''}`,
			`ids:  message ${m.id}  thread ${m.threadId}`,
			m.body !== undefined
				? `\n${m.body}`
				: m.snippet
					? `     ${m.snippet}`
					: null,
			m.attachments?.length
				? `Attachments: ${m.attachments.map((x) => `${x.filename} (${x.attachmentId.slice(0, 12)}…)`).join(', ')}`
				: null,
		]
			.filter(Boolean)
			.join('\n');
	if (Array.isArray(out)) console.log(out.map(one).join('\n\n'));
	else if (out.messages) console.log(out.messages.map(one).join('\n\n'));
	else
		console.log(
			typeof out === 'string' ? out : JSON.stringify(out, null, 1),
		);
}

const metaQuery = () => {
	const q = new URLSearchParams({ format: 'metadata' });
	['From', 'To', 'Cc', 'Subject', 'Date'].forEach((h) =>
		q.append('metadataHeaders', h),
	);
	return q;
};
const body = () =>
	flags['body-file']
		? readFileSync(flags['body-file'], 'utf8')
		: flags.body === true
			? ''
			: flags.body;
const draftArgs = () => ({
	to: flags.to,
	cc: flags.cc,
	bcc: flags.bcc,
	subject: flags.subject,
	body: body(),
	reply_to_message_id: flags.reply,
});

const commands = {
	async accounts() {
		return L.accounts().map((a) => ({
			email: a.email,
			drafts: L.draftsUrl(a),
		}));
	},
	async search(query = '') {
		const list = flags.account
			? [L.resolveAccount(flags.account)]
			: L.accounts();
		const n = Math.min(Math.max(1, Number(flags.max) || 15), 50);
		const per = await Promise.all(
			list.map(async (acct) => {
				try {
					const r = await L.gmail(acct, '/messages', {
						query: { q: query, maxResults: String(n) },
					});
					return Promise.all(
						(r.messages ?? []).map(async (m) =>
							L.summarize(
								acct,
								await L.gmail(
									acct,
									`/messages/${m.id}?${metaQuery()}`,
								),
							),
						),
					);
				} catch (e) {
					return [{ account: acct.email, error: e.message }];
				}
			}),
		);
		return per
			.flat()
			.sort(
				(a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0),
			);
	},
	async thread(account, id) {
		const acct = L.resolveAccount(account);
		const t = await L.gmail(acct, `/threads/${id}`, {
			query: { format: 'full' },
		});
		return {
			account: acct.email,
			threadId: t.id,
			messages: (t.messages ?? []).map((m) => L.full(acct, m)),
		};
	},
	async message(account, id) {
		const acct = L.resolveAccount(account);
		return L.full(
			acct,
			await L.gmail(acct, `/messages/${id}`, {
				query: { format: 'full' },
			}),
		);
	},
	async attachment(account, messageId, attachmentId, filename, dir) {
		if (!dir)
			throw new Error(
				'usage: gmail attachment <account> <messageId> <attachmentId> <filename> <dir>',
			);
		const acct = L.resolveAccount(account);
		const a = await L.gmail(
			acct,
			`/messages/${messageId}/attachments/${attachmentId}`,
		);
		mkdirSync(resolve(dir), { recursive: true });
		const path = join(resolve(dir), L.basename(filename));
		const buf = Buffer.from(a.data, 'base64url');
		writeFileSync(path, buf);
		return { saved: path, bytes: buf.length };
	},
	async draft(account) {
		const acct = L.resolveAccount(account);
		const d = await L.draftMessage(acct, draftArgs());
		const r = await L.gmail(acct, '/drafts', {
			method: 'POST',
			body: { message: d.message },
		});
		L.log(
			`DRAFT_CREATE ${acct.email} id=${r.id} to=${d.to} thread=${d.threadId ?? 'new'} subject=${JSON.stringify(d.subject)}`,
		);
		return {
			draftId: r.id,
			account: acct.email,
			to: d.to,
			subject: d.subject,
			threadId: d.threadId ?? r.message?.threadId,
			inThread: Boolean(d.threadId),
			open: L.draftsUrl(acct),
		};
	},
	async 'update-draft'(account, draftId) {
		const acct = L.resolveAccount(account);
		const d = await L.draftMessage(acct, draftArgs());
		const r = await L.gmail(acct, `/drafts/${draftId}`, {
			method: 'PUT',
			body: { id: draftId, message: d.message },
		});
		L.log(
			`DRAFT_UPDATE ${acct.email} id=${r.id} to=${d.to} thread=${d.threadId ?? 'new'} subject=${JSON.stringify(d.subject)}`,
		);
		return {
			draftId: r.id,
			account: acct.email,
			to: d.to,
			subject: d.subject,
			open: L.draftsUrl(acct),
		};
	},
	async drafts(account) {
		const acct = L.resolveAccount(account);
		const r = await L.gmail(acct, '/drafts', {
			query: {
				maxResults: String(Math.min(Number(flags.max) || 15, 50)),
			},
		});
		return Promise.all(
			(r.drafts ?? []).map(async (d) => {
				const m = (
					await L.gmail(acct, `/drafts/${d.id}`, {
						query: { format: 'full' },
					})
				).message;
				return {
					draftId: d.id,
					threadId: m.threadId,
					to: L.header(m, 'To'),
					subject: L.header(m, 'Subject'),
					body: L.extract(m.payload).body.slice(0, 500),
				};
			}),
		);
	},
	async link(hint) {
		spawnSync(
			'node',
			[
				new URL('./auth.mjs', import.meta.url).pathname,
				...(hint ? [hint] : []),
			],
			{ stdio: 'inherit' },
		);
		return L.accounts().map((a) => a.email);
	},
};

if (!cmd || !commands[cmd]) {
	console.error(
		readFileSync(new URL(import.meta.url), 'utf8')
			.split('\n')
			.filter((l) => l.startsWith('//'))
			.slice(0, 16)
			.map((l) => l.slice(3))
			.join('\n'),
	);
	process.exit(cmd ? 1 : 0);
}
try {
	print(await commands[cmd](...rest));
} catch (e) {
	console.error(`gmail ${cmd}: ${e.message}`);
	process.exit(1);
}
