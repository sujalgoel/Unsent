import { readFileSync } from 'node:fs';
import type { DraftInput, Flags } from '../types/index.ts';
import { flagList, flagText } from '../flags/index.ts';
import { stdin } from '../util/index.ts';

// --body-file f.txt, --body-file - (read stdin), or --body "text".
function bodyFrom(flags: Flags): string | undefined {
	const file = flagText(flags['body-file']);
	if (file === '-') return stdin.read();
	return file ? readFileSync(file, 'utf8') : flagText(flags.body);
}

// Draft fields from the command-line flags. --attach can be repeated.
export function draftInputFromFlags(flags: Flags): DraftInput {
	const on = (name: string) => flags[name] === true;
	return {
		to: flagText(flags.to),
		cc: flagText(flags.cc),
		bcc: flagText(flags.bcc),
		subject: flagText(flags.subject),
		body: bodyFrom(flags),
		replyToMessageId: flagText(flags.reply),
		attachments: flagList(flags.attach),
		removeAttachments: flagList(flags['remove-attach']),
		replyAll: on('all'),
		replyThreadId: flagText(flags['reply-thread']),
		force: on('force'),
		dryRun: on('dry-run'),
		quote: on('quote'),
		signature: on('signature'),
		from: flagText(flags.from),
		forwardId: flagText(flags.forward),
		markdown: on('markdown'),
	};
}
