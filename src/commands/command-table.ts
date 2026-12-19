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
	draft: draftCommand,
	'update-draft': updateDraftCommand,
	drafts: draftsCommand,
	'delete-draft': deleteDraftCommand,
	link: linkCommand,
};
