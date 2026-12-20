import type { FlagSpec } from '../types/index.ts';
import { flag as f } from './flag.ts';

const dryRun = [f('dry-run', 'show what would change, change nothing')];

// Sets of flags several commands share.
export const flagGroups: Readonly<Record<string, FlagSpec[]>> = {
	// every command accepts these
	output: [
		f('format', 'json (default), text, tsv, csv, ndjson or yaml', 'format'),
		f('text', 'short for --format text'),
		f(
			'fields',
			'only these fields, comma-separated (dotted paths allowed)',
			'list',
		),
		f('safe', 'strip hidden characters and mark email text as untrusted'),
	],
	search: [
		f('account', 'search one account instead of all', 'account'),
		f('max', 'messages per account (default 15, max 100)', 'n'),
		f('all', 'every page, up to 2,000 per account'),
		f(
			'page-token',
			'continue from a previous page (with --account)',
			'token',
		),
		f('headers', 'extra headers to include, comma-separated', 'list'),
		f('body', 'include each message text'),
		f('max-body', 'trim bodies to this many characters', 'n'),
		f(
			'cache',
			'reuse this search result while younger than this (5m)',
			'duration',
		),
	],
	draft: [
		f('to', 'recipients', 'addresses'),
		f('cc', 'Cc recipients', 'addresses'),
		f('bcc', 'Bcc recipients', 'addresses'),
		f('subject', 'subject line', 'text'),
		f('body', 'body text', 'text'),
		f('body-file', 'read the body from a file, or - for stdin', 'file'),
		f('attach', 'attach a file', 'file', true),
		f('from', 'a verified send-as alias', 'alias'),
		f('signature', 'add the Gmail signature'),
		f('markdown', 'render the body as Markdown'),
		...dryRun,
	],
	reply: [
		f('reply', 'reply inside this message thread', 'messageId'),
		f(
			'reply-thread',
			'reply to the newest message of this thread',
			'threadId',
		),
		f('all', 'reply-all'),
		f('quote', 'quote the original under the reply'),
		f('force', 'skip the newer-message check'),
		f('forward', 'forward this message as a draft', 'messageId'),
		f('eml', 'save this .eml file as a draft', 'file'),
	],
	organize: [
		f('query', 'act on the messages this search finds', 'search'),
		f('all', 'with --query: every page'),
		f('threads', 'the ids are thread ids'),
		...dryRun,
	],
	maxBody: [f('max-body', 'trim bodies to this many characters', 'n')],
	dryRun,
};
