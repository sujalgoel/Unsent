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

// Every command, for `gmail schema`, shell completion and the MCP server.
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
		],
		true,
	),
	spec(
		'link-service',
		'Workspace: act as a user through a service account',
		['keyFile'],
		[flag('user', 'the address to act as', 'email')],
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
];
