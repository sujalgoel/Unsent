// The help text shown by `unsent` with no command.
export const usageText = `unsent: read and draft email in all your Gmail accounts.
It makes drafts only. It has no send command: you send drafts in Gmail.

  unsent accounts
  unsent search "<gmail query>" [--account work] [--max 15]
      [--all] [--page-token t] [--headers List-Id,...] [--body] [--max-body 500]
  unsent inbox | unread | today ["more terms"]   shortcuts, same flags as search
  unsent thread <account> <threadId> [--max-body 500]
  unsent message <account> <messageId> [more ids...] [--max-body 500]
  unsent attachment <account> <messageId> <attachmentId> <filename> <dir>
  unsent attachments <account> <messageId|threadId> <dir> [--match "*.pdf"]
  unsent raw <account> <messageId> [--out file.eml]
  unsent draft <account> --to a@b.com [--cc ..] [--bcc ..] --subject "..." --body-file draft.txt
  unsent draft <account> --reply <messageId> --body-file draft.txt
      [--all] reply-all   [--quote] quote the original   [--force] skip the newer-message check
  unsent draft <account> --reply-thread <threadId>    answer the newest message in a thread
  unsent draft <account> --forward <messageId> [--to ..]   forward as a draft, attachments kept
      also: [--from alias] [--signature] [--markdown] [--body-file -] [--dry-run]
  unsent draft <account> --eml message.eml            save an .eml file as a draft
      add --attach file.pdf to attach a file; repeat it for more (25 MB in total)
  unsent update-draft <account> <draftId> [--to ..] [--subject ..] [--body-file ..]
      [--attach file]... [--remove-attach filename]...
      edits in place: anything you don't pass stays as it is
  unsent drafts <account> [--max 15]
  unsent draft-show <account> <draftId>
  unsent delete-draft <account> <draftId>      deletes it for good
  unsent aliases <account>                            send-as addresses for --from

Organize (ids, "-" for ids on stdin, or --query "<search>" [--all]; --threads, --dry-run):
  unsent archive|unarchive|mark-read|mark-unread|star|unstar <account> <ids...>
  unsent important|unimportant|spam|unspam|trash|untrash <account> <ids...>
  unsent label <account> <ids...> --add "Name" --remove "Name"
  unsent labels <account> [--counts] [--user]
  unsent label-create|label-delete <account> "<name>"
  unsent label-rename <account> "<old>" "<new>"
  unsent label-suggest <account> <messageId>

Accounts:
  unsent setup [--client <downloaded.json>]   checks the setup, says what's next
  unsent link [email] [--manual] [--read-only] [--with contacts,calendar]
  unsent token-store <account> keychain|file   where the login is kept
  unsent unlink <account> [--keep-access]     cancels the login at Google and removes it here

Filters and settings:
  unsent filters <account> [--xml]            filters-apply <account> <file> [--prune] [--dry-run]
  unsent filter-create <account> --from x --label L --archive ...   filter-delete, filter-test
  unsent signature <account> [--set ..]       mail-settings, imap|pop on|off, vacation-off

Backup:
  unsent backup <account> <folder> [--query ..] [--dry-run]   run again for just the changes
  unsent restore <account> <folder|file.mbox> [--label Restored]
  unsent export <account> --query ".." --mbox out.mbox | --eml folder

Watching:
  unsent watch "<search>" [--account a] [--timeout 30m] [--interval 30s] [--stream]
  unsent push-start <account> --topic projects/<p>/topics/<t> [--label INBOX]
  unsent push-stop <account>

Contacts, calendar, summaries (link with --with contacts,calendar):
  unsent contacts <account> "<name>"          calendars, events, event-add, event-delete
  unsent summarize <account> <threadId> [--last N]   uses your Anthropic API key
  unsent anthropic-key set [--keychain] | show | remove

Analytics:
  unsent top-senders <account> [--query "in:inbox"] [--scan 500] [--top 20] [--by domain]
  unsent stats <account>                message, folder and label totals
  unsent size <account> [--query ..]    how much space mail takes
  unsent profile <account>              address, totals, history id

Scripting:
  unsent schema                       every command, flag, format and exit code as JSON
  unsent completion zsh|bash|fish     a shell completion script to install
  unsent mcp                          run as an MCP server for AI agents (no send)
  unsent shell                        type commands interactively

Search covers every account unless you name one with --account.
An account can be the full address or a unique part of it, like "work".
Output is JSON. --format text|tsv|csv|ndjson|yaml, --fields a,b, --safe.
Exit codes: 0 ok, 1 error, 2 usage, 3 login, 4 not found, 5 rate limited, 6 Google, 7 watch timed out, 8 refused.
UNSENT_READ_ONLY=1 refuses changes; UNSENT_ALLOW=search,thread allows only those.`;
