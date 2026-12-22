import { readFileSync } from 'node:fs';
import { resolveAccount, logActivity } from '../config/index.ts';
import { gmailRequest } from '../api/index.ts';
import { composeDraft, draftsUrl } from '../drafts/index.ts';
import { flagText } from '../flags/index.ts';
import type { Account, ComposedDraft, Flags } from '../types/index.ts';
import { draftInputFromFlags } from './draft-input-from-flags.ts';

interface CreatedDraft {
	id: string;
	message?: { threadId?: string };
}

// A draft made from an .eml file as it is (headers, body, attachments).
function emlDraft(path: string): ComposedDraft {
	const raw = readFileSync(path).toString('base64url');
	return {
		message: { raw },
		to: '(from the .eml file)',
		subject: '(from the .eml file)',
		threadId: undefined,
		files: [],
	};
}

async function save(account: Account, d: ComposedDraft) {
	const created = await gmailRequest<CreatedDraft>(account, '/drafts', {
		method: 'POST',
		body: { message: d.message },
	});
	logActivity(
		`DRAFT_CREATE ${account.email} id=${created.id} to=${d.to} thread=${d.threadId ?? 'new'} subject=${JSON.stringify(d.subject)} files=${JSON.stringify(d.files)}`,
	);
	return created;
}

// unsent draft <account> [--to ..] [--reply <id> | --reply-thread <id> | --forward <id>]
//   [--all] [--quote] [--signature] [--from alias] [--markdown] [--dry-run] [--force]
//   [--eml file.eml] --body-file f.txt|-
// Creates a draft. It never sends. --dry-run shows the draft and saves nothing.
export async function draftCommand([accountName]: string[], flags: Flags) {
	const account = resolveAccount(accountName);
	const eml = flagText(flags.eml);
	const d = eml
		? emlDraft(eml)
		: await composeDraft(account, draftInputFromFlags(flags));
	const view = {
		account: account.email,
		from: d.from,
		to: d.to,
		cc: d.cc,
		subject: d.subject,
		attachments: d.files,
	};
	if (flags['dry-run'] === true)
		return { dryRun: true, saved: false, ...view, threadId: d.threadId };
	const created = await save(account, d);
	return {
		draftId: created.id,
		...view,
		threadId: d.threadId ?? created.message?.threadId,
		inThread: Boolean(d.threadId),
		open: draftsUrl(account),
	};
}
