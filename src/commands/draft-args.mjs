import { readFileSync } from 'node:fs';

// Draft fields from the command-line flags. The body comes from --body-file
// (keeps quotes and new lines intact) or --body.
export function draftArgs(flags) {
	let body = typeof flags.body === 'string' ? flags.body : '';
	if (flags['body-file']) body = readFileSync(flags['body-file'], 'utf8');
	return {
		to: flags.to,
		cc: flags.cc,
		bcc: flags.bcc,
		subject: flags.subject,
		body,
		reply_to_message_id: flags.reply,
	};
}
