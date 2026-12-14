import { readFileSync } from 'node:fs';
import type { DraftInput, Flags } from '../types/index.ts';
import { flagList } from './flag-list.ts';
import { flagText } from './flag-text.ts';

// Draft fields from the command-line flags. The body comes from --body-file
// (keeps quotes and new lines intact) or --body; --attach can be repeated.
export function draftInputFromFlags(flags: Flags): DraftInput {
	const file = flagText(flags['body-file']);
	return {
		to: flagText(flags.to),
		cc: flagText(flags.cc),
		bcc: flagText(flags.bcc),
		subject: flagText(flags.subject),
		body: file ? readFileSync(file, 'utf8') : flagText(flags.body),
		replyToMessageId: flagText(flags.reply),
		attachments: flagList(flags.attach),
		removeAttachments: flagList(flags['remove-attach']),
	};
}
