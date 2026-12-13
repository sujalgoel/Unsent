import { accountsCommand } from './accounts-command.mjs';
import { searchCommand } from './search-command.mjs';
import { threadCommand } from './thread-command.mjs';
import { messageCommand } from './message-command.mjs';
import { attachmentCommand } from './attachment-command.mjs';
import { draftCommand } from './draft-command.mjs';
import { updateDraftCommand } from './update-draft-command.mjs';
import { draftsCommand } from './drafts-command.mjs';
import { linkCommand } from './link-command.mjs';

// Command name -> handler(positionalArgs, flags). There is no send command.
export const commandTable = {
	accounts: accountsCommand,
	search: searchCommand,
	thread: threadCommand,
	message: messageCommand,
	attachment: attachmentCommand,
	draft: draftCommand,
	'update-draft': updateDraftCommand,
	drafts: draftsCommand,
	link: linkCommand,
};
