import type { CommandHandler } from '../types/index.ts';
import { accountsCommand } from './accounts-command.ts';
import { searchCommand } from './search-command.ts';
import { shortcutCommand } from './shortcut-command.ts';
import { threadCommand } from './thread-command.ts';
import { messageCommand } from './message-command.ts';
import { attachmentCommand } from './attachment-command.ts';
import { draftCommand } from './draft-command.ts';
import { updateDraftCommand } from './update-draft-command.ts';
import { draftsCommand } from './drafts-command.ts';
import { deleteDraftCommand } from './delete-draft-command.ts';
import { linkCommand } from './link-command.ts';
import { attachmentsCommand } from './attachments-command.ts';
import { rawCommand } from './raw-command.ts';
import { draftShowCommand } from './draft-show-command.ts';
import { unlinkCommand } from './unlink-command.ts';
import { aliasesCommand } from './aliases-command.ts';
import { labelsCommand } from './labels-command.ts';
import { labelCreateCommand } from './label-create-command.ts';
import { labelRenameCommand } from './label-rename-command.ts';
import { labelDeleteCommand } from './label-delete-command.ts';
import { labelSuggestCommand } from './label-suggest-command.ts';
import { labelCommand } from './label-command.ts';
import { actionCommand } from './action-command.ts';
import { schemaCommand } from './schema-command.ts';
import { completionCommand } from './completion-command.ts';
import { mcpCommand } from './mcp-command.ts';
import { shellCommand } from './shell-command.ts';
import { topSendersCommand } from './top-senders-command.ts';
import { statsCommand } from './stats-command.ts';
import { sizeCommand } from './size-command.ts';
import { profileCommand } from './profile-command.ts';
import { watchCommand } from './watch-command.ts';
import { pushStartCommand } from './push-start-command.ts';
import { pushStopCommand } from './push-stop-command.ts';
import { tokenStoreCommand } from './token-store-command.ts';
import { setupCommand } from './setup-command.ts';
import { filtersCommand } from './filters-command.ts';
import { filterCreateCommand } from './filter-create-command.ts';
import { filterDeleteCommand } from './filter-delete-command.ts';
import { filtersApplyCommand } from './filters-apply-command.ts';
import { filterTestCommand } from './filter-test-command.ts';
import { mailSettingsCommand } from './mail-settings-command.ts';
import { vacationOffCommand } from './vacation-off-command.ts';
import { mailAccessSet } from './mail-access-set-command.ts';
import { signatureCommand } from './signature-command.ts';
import { backupCommand } from './backup-command.ts';
import { restoreCommand } from './restore-command.ts';
import { exportCommand } from './export-command.ts';
import { cacheClearCommand } from './cache-clear-command.ts';
import { notmuchSyncCommand } from './notmuch-sync-command.ts';
import { summarizeCommand } from './summarize-command.ts';
import { anthropicKeyCommand } from './anthropic-key-command.ts';
import { contactsCommand } from './contacts-command.ts';
import { calendarsCommand } from './calendars-command.ts';
import { eventsCommand } from './events-command.ts';
import { eventAddCommand } from './event-add-command.ts';
import { eventDeleteCommand } from './event-delete-command.ts';

// Command name -> handler(positionalArgs, flags). There is no send command.
export const commandTable: Readonly<Record<string, CommandHandler>> = {
	accounts: accountsCommand,
	search: searchCommand,
	inbox: shortcutCommand('inbox'),
	unread: shortcutCommand('unread'),
	today: shortcutCommand('today'),
	thread: threadCommand,
	message: messageCommand,
	attachment: attachmentCommand,
	attachments: attachmentsCommand,
	raw: rawCommand,
	'draft-show': draftShowCommand,
	unlink: unlinkCommand,
	aliases: aliasesCommand,
	labels: labelsCommand,
	'label-create': labelCreateCommand,
	'label-rename': labelRenameCommand,
	'label-delete': labelDeleteCommand,
	'label-suggest': labelSuggestCommand,
	label: labelCommand,
	archive: actionCommand('archive'),
	unarchive: actionCommand('unarchive'),
	'mark-read': actionCommand('mark-read'),
	'mark-unread': actionCommand('mark-unread'),
	star: actionCommand('star'),
	unstar: actionCommand('unstar'),
	important: actionCommand('important'),
	unimportant: actionCommand('unimportant'),
	spam: actionCommand('spam'),
	unspam: actionCommand('unspam'),
	trash: actionCommand('trash'),
	untrash: actionCommand('untrash'),
	schema: schemaCommand,
	completion: completionCommand,
	mcp: mcpCommand,
	shell: shellCommand,
	'top-senders': topSendersCommand,
	stats: statsCommand,
	size: sizeCommand,
	profile: profileCommand,
	watch: watchCommand,
	'push-start': pushStartCommand,
	'push-stop': pushStopCommand,
	'token-store': tokenStoreCommand,
	setup: setupCommand,
	filters: filtersCommand,
	'filter-create': filterCreateCommand,
	'filter-delete': filterDeleteCommand,
	'filters-apply': filtersApplyCommand,
	'filter-test': filterTestCommand,
	'mail-settings': mailSettingsCommand,
	'vacation-off': vacationOffCommand,
	imap: (a, f) => mailAccessSet('imap', a, f),
	pop: (a, f) => mailAccessSet('pop', a, f),
	signature: signatureCommand,
	backup: backupCommand,
	restore: restoreCommand,
	export: exportCommand,
	'cache-clear': cacheClearCommand,
	'notmuch-sync': notmuchSyncCommand,
	summarize: summarizeCommand,
	'anthropic-key': anthropicKeyCommand,
	contacts: contactsCommand,
	calendars: calendarsCommand,
	events: eventsCommand,
	'event-add': eventAddCommand,
	'event-delete': eventDeleteCommand,
	draft: draftCommand,
	'update-draft': updateDraftCommand,
	drafts: draftsCommand,
	'delete-draft': deleteDraftCommand,
	link: linkCommand,
};
