import { readFileSync } from 'node:fs';
import type { DraftInput, Flags } from '../types/index.ts';

const text = (value: string | true | undefined): string | undefined =>
	typeof value === 'string' ? value : undefined;

// Draft fields from the command-line flags. The body comes from --body-file
// (keeps quotes and new lines intact) or --body.
export function draftInputFromFlags(flags: Flags): DraftInput {
	const file = text(flags['body-file']);
	return {
		to: text(flags.to),
		cc: text(flags.cc),
		bcc: text(flags.bcc),
		subject: text(flags.subject),
		body: file ? readFileSync(file, 'utf8') : (text(flags.body) ?? ''),
		replyToMessageId: text(flags.reply),
	};
}
