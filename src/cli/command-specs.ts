import type { CommandSpec, FlagSpec } from '../types/index.ts';
import { flag } from './flag.ts';
import { flagGroups } from './flag-groups.ts';

const g = (name: string): FlagSpec[] => flagGroups[name] ?? [];
const draftFlags = g('draft');
const dryRunFlag = g('dryRun');
const maxBodyFlag = g('maxBody');
const organizeFlags = g('organize');
const replyFlags = g('reply');
const searchFlags = g('search');

const spec = (
	name: string,
	summary: string,
	args: string[],
	flags: FlagSpec[] = [],
	changes = false,
): CommandSpec => ({
	name,
	summary,
	args,
	flags,
	changes,
});
const ids = ['account', '...ids'];

const filterFlags: FlagSpec[] = [
	flag('from', 'sender matches', 'text'),
	flag('to', 'recipient matches', 'text'),
	flag('subject', 'subject matches', 'text'),
	flag('query', 'has these words (any Gmail search)', 'search'),
	flag('not', "doesn't have these words", 'search'),
	flag('has-attachment', 'only mail with attachments'),
	flag('larger', 'bigger than this many bytes', 'bytes'),
	flag('smaller', 'smaller than this many bytes', 'bytes'),
	flag('label', 'apply this label', 'label', true),
	flag(
		'category',
		'put in this tab (social, promotions, updates, forums)',
		'name',
		true,
	),
	flag('archive', 'skip the inbox'),
	flag('mark-read', 'mark as read'),
	flag('star', 'star it'),
	flag('trash', 'delete it (to Trash)'),
	flag('important', 'always mark important'),
	flag('never-important', 'never mark important'),
	flag('never-spam', 'never send to spam'),
];

const settingsSpecs: CommandSpec[] = [
	spec(
		'filters',
		'list filters (a filters file); --xml for Gmail export',
		['account'],
		[flag('xml', "Gmail's XML export format")],
	),
	spec(
		'filter-create',
		'create a filter (never forwards)',
		['account'],
		[...filterFlags, ...dryRunFlag],
		true,
	),
	spec(
		'filter-delete',
		'delete filters by id',
		['account', '...filterIds'],
		dryRunFlag,
		true,
	),
	spec(
		'filters-apply',
		'make filters match a file (JSON or Gmail XML)',
		['account', 'file'],
		[flag('prune', 'also delete filters not in the file'), ...dryRunFlag],
		true,
	),
	spec(
		'filter-test',
		'how much existing mail a filter would catch',
		['account'],
		[
			flag('file', 'every filter in this file', 'file'),
			flag('id', 'this existing filter', 'filterId'),
			...filterFlags,
		],
	),
	spec('mail-settings', 'vacation, IMAP, POP, forwarding, language', [
		'account',
	]),
	spec(
		'vacation-off',
		'turn the vacation auto-reply off',
		['account'],
		dryRunFlag,
		true,
	),
	spec(
		'imap',
		'turn IMAP access on or off',
		['account', 'on|off'],
		dryRunFlag,
		true,
	),
	spec(
		'pop',
		'turn POP access on or off',
		['account', 'on|off'],
		dryRunFlag,
		true,
	),
	spec(
		'signature',
		'show or change a signature',
		['account'],
		[
			flag('from', 'which send-as address', 'email'),
			flag('set', 'new signature (HTML)', 'html'),
			flag('set-file', 'new signature from a file', 'file'),
			...dryRunFlag,
		],
		true,
	),
];

const actionSpecs: CommandSpec[] = [
	['archive', 'take messages out of the inbox'],
	['unarchive', 'put messages back in the inbox'],
	['mark-read', 'mark messages read'],
	['mark-unread', 'mark messages unread'],
	['star', 'star messages'],
	['unstar', 'remove stars'],
	['important', 'mark important'],
	['unimportant', 'mark not important'],
	['spam', 'report as spam'],
	['unspam', 'move out of spam'],
	['trash', 'move to Trash'],
	['untrash', 'move out of Trash'],
].map(([n, s]) => spec(n ?? '', s ?? '', ids, organizeFlags, true));

// Every command, for `unsent schema`, shell completion and the MCP server.
// There is no send command.
export const commandSpecs: CommandSpec[] = [
	spec('accounts', 'list linked accounts', []),
	spec(
		'search',
		'search with Gmail query syntax, all accounts at once',
		['query'],
		searchFlags,
	),
	spec('inbox', 'search the inbox', ['extra?'], searchFlags),
	spec('unread', 'search unread inbox mail', ['extra?'], searchFlags),
	spec('today', 'search mail since midnight', ['extra?'], searchFlags),
	spec(
		'thread',
		'a whole conversation',
		['account', 'threadId'],
		maxBodyFlag,
	),
	spec(
		'message',
		'one or more messages in full',
		['account', 'messageId', '...more'],
		maxBodyFlag,
	),
	spec(
		'raw',
		'a message exactly as Gmail stores it',
		['account', 'messageId'],
		[flag('out', 'save as this .eml file', 'file')],
		true,
	),
	spec(
		'attachment',
		'save one attachment',
		['account', 'messageId', 'attachmentId', 'filename', 'dir'],
		[],
		true,
	),
	spec(
		'attachments',
		'save every attachment of a message, thread or draft',
		['account', 'id', 'dir'],
		[flag('match', 'only names matching this pattern', 'pattern')],
		true,
	),
	spec(
		'draft',
		'create a draft (never sends)',
		['account'],
		[...draftFlags, ...replyFlags],
		true,
	),
	spec(
		'update-draft',
		'edit a draft in place',
		['account', 'draftId'],
		[
			...draftFlags,
			flag('remove-attach', 'take a file off the draft', 'name', true),
		],
		true,
	),
	spec(
		'drafts',
		'list drafts',
		['account'],
		[flag('max', 'how many (default 15)', 'n')],
	),
	spec('draft-show', 'one draft in full', ['account', 'draftId']),
	spec(
		'delete-draft',
		'delete a draft for good',
		['account', 'draftId'],
		dryRunFlag,
		true,
	),
	spec('aliases', 'send-as addresses for --from', ['account']),
	spec(
		'labels',
		'list labels',
		['account'],
		[
			flag('counts', 'include message and unread totals'),
			flag('user', 'only your own labels'),
		],
	),
	spec(
		'label',
		'add or remove labels',
		ids,
		[
			flag('add', 'label to add', 'name', true),
			flag('remove', 'label to remove', 'name', true),
			...organizeFlags,
		],
		true,
	),
	spec('label-create', 'make a label', ['account', 'name'], dryRunFlag, true),
	spec(
		'label-rename',
		'rename a label',
		['account', 'old', 'new'],
		dryRunFlag,
		true,
	),
	spec(
		'label-delete',
		'remove a label',
		['account', 'name'],
		dryRunFlag,
		true,
	),
	spec('label-suggest', 'labels you used for this sender', [
		'account',
		'messageId',
	]),
	...actionSpecs,
	spec(
		'link',
		'link another account (browser sign-in)',
		['email?'],
		[
			flag('read-only', 'ask Google for read-only access'),
			flag(
				'manual',
				'sign in on another device and paste the address back',
			),
			flag(
				'with',
				'also allow contacts and/or calendar',
				'contacts,calendar',
			),
		],
		true,
	),
	spec(
		'token-store',
		'move a saved login between its file and the OS keychain',
		['account', 'keychain|file'],
		dryRunFlag,
		true,
	),
	spec(
		'setup',
		'check the setup and say what to do next',
		[],
		[
			flag(
				'client',
				'install the OAuth client JSON downloaded from Google',
				'file',
			),
			flag('force', 'replace an existing client file'),
		],
	),
	spec(
		'unlink',
		'cancel a login and remove it here',
		['account'],
		[flag('keep-access', 'do not cancel it at Google'), ...dryRunFlag],
		true,
	),
	spec('schema', 'every command, flag, format and exit code as JSON', []),
	spec('completion', 'print a shell completion script', ['zsh|bash|fish']),
	spec('mcp', 'run as an MCP server on stdio (no send)', []),
	spec('shell', 'type commands interactively', []),
	spec(
		'top-senders',
		'who sends you the most',
		['account'],
		[
			flag(
				'query',
				'which messages to look at (default in:inbox)',
				'search',
			),
			flag(
				'scan',
				'how many of the newest to read (default 500, max 2,000)',
				'n',
			),
			flag('top', 'how many senders to show (default 20)', 'n'),
			flag('by', 'group by "domain" instead of address', 'domain'),
		],
	),
	spec('stats', 'message, folder and label totals', ['account']),
	spec(
		'size',
		'how much space mail takes',
		['account'],
		[
			flag('query', 'only messages matching this search', 'search'),
			flag('scan', 'how many of the newest to read (default 2,000)', 'n'),
		],
	),
	spec('profile', 'address, totals and history id', ['account']),
	spec(
		'watch',
		'wait for new mail matching a search',
		['query'],
		[
			flag('account', 'only this account (default: all)', 'account'),
			flag(
				'timeout',
				'give up after this long (default 30m, max 24h)',
				'duration',
			),
			flag(
				'interval',
				'how often to check (default 30s, min 5s)',
				'duration',
			),
			flag('stream', 'keep going and print each match as a JSON line'),
		],
	),
	spec(
		'push-start',
		'have Gmail notify a Pub/Sub topic on new mail',
		['account'],
		[
			flag('topic', 'projects/<project>/topics/<topic>', 'topic'),
			flag('label', 'only changes in this label', 'label', true),
		],
		true,
	),
	spec('push-stop', 'stop Pub/Sub notifications', ['account'], [], true),
	...settingsSpecs,
	spec(
		'backup',
		'save mail as .eml files; run again for just the changes',
		['account', 'folder'],
		[
			flag('query', 'only mail matching this search', 'search'),
			flag('max', 'at most this many messages', 'n'),
			...dryRunFlag,
		],
		false,
	),
	spec(
		'restore',
		'put backed-up mail back (skips what is already there)',
		['account', 'source'],
		[
			flag(
				'label',
				'label for restored mail (default Restored)',
				'label',
			),
			flag('inbox', 'also put it in the inbox'),
			...dryRunFlag,
		],
		true,
	),
	spec(
		'export',
		'matching mail as an mbox file or .eml files',
		['account'],
		[
			flag('query', 'which mail', 'search'),
			flag('mbox', 'write one mbox file', 'file'),
			flag('eml', 'write .eml files into this folder', 'folder'),
			flag('max', 'at most this many (default 1,000)', 'n'),
		],
	),
	spec('cache-clear', 'forget cached search results', []),
	spec(
		'notmuch-sync',
		'two-way sync of mail and labels with notmuch',
		['account', 'maildir'],
		[
			flag('query', 'only mail matching this search', 'search'),
			flag('max', 'at most this many (default 10,000)', 'n'),
			...dryRunFlag,
		],
		true,
	),
	spec(
		'summarize',
		'summary, action items and who owes a reply (your Anthropic key)',
		['account', 'threadId'],
		[
			flag('last', 'only the last N messages', 'n'),
			flag('model', 'Claude model (default claude-opus-5-5)', 'id'),
		],
	),
	spec(
		'anthropic-key',
		'save the API key summarize uses (file, or --keychain)',
		['set|show|remove'],
		[flag('keychain', 'keep it in the OS keychain instead of a file')],
	),
	spec('contacts', 'people matching a name, with their addresses', [
		'account',
		'name',
	]),
	spec('calendars', 'the calendars you can see', ['account']),
	spec(
		'events',
		'upcoming calendar events',
		['account'],
		[
			flag('days', 'how many days ahead (default 7)', 'n'),
			flag('query', 'only events matching text', 'text'),
			flag('calendar', 'calendar id (default primary)', 'id'),
		],
	),
	spec(
		'event-add',
		'add an event to your calendar (no guests, no email)',
		['account'],
		[
			flag('title', 'what it is', 'text'),
			flag('start', 'date or date and time', 'when'),
			flag('end', 'date or date and time', 'when'),
			flag('location', 'where', 'text'),
			flag('description', 'notes', 'text'),
			flag('calendar', 'calendar id (default primary)', 'id'),
			...dryRunFlag,
		],
		true,
	),
	spec(
		'event-delete',
		'delete a calendar event (no email)',
		['account', 'eventId'],
		[
			flag('calendar', 'calendar id (default primary)', 'id'),
			...dryRunFlag,
		],
		true,
	),
];
