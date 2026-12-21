// The help text shown by `gmail` with no command.
export const usageText = `gmail: read and draft email in all your Gmail accounts.
It makes drafts only. It has no send command: you send drafts in Gmail.

  gmail accounts
  gmail search "<gmail query>" [--account work] [--max 15]
      [--all] [--page-token t] [--headers List-Id,...] [--body] [--max-body 500]
  gmail inbox | unread | today ["more terms"]   shortcuts, same flags as search
  gmail thread <account> <threadId> [--max-body 500]
  gmail message <account> <messageId> [more ids...] [--max-body 500]
  gmail attachment <account> <messageId> <attachmentId> <filename> <dir>
  gmail attachments <account> <messageId|threadId> <dir> [--match "*.pdf"]
  gmail raw <account> <messageId> [--out file.eml]
  gmail draft <account> --to a@b.com [--cc ..] [--bcc ..] --subject "..." --body-file draft.txt
  gmail draft <account> --reply <messageId> --body-file draft.txt
      [--all] reply-all   [--quote] quote the original   [--force] skip the newer-message check
  gmail draft <account> --reply-thread <threadId>    answer the newest message in a thread
  gmail draft <account> --forward <messageId> [--to ..]   forward as a draft, attachments kept
      also: [--from alias] [--signature] [--markdown] [--body-file -] [--dry-run]
  gmail draft <account> --eml message.eml            save an .eml file as a draft
      add --attach file.pdf to attach a file; repeat it for more (25 MB in total)
  gmail update-draft <account> <draftId> [--to ..] [--subject ..] [--body-file ..]
      [--attach file]... [--remove-attach filename]...
      edits in place: anything you don't pass stays as it is
  gmail drafts <account> [--max 15]
  gmail draft-show <account> <draftId>
  gmail delete-draft <account> <draftId>      deletes it for good
  gmail aliases <account>                            send-as addresses for --from

Organize (ids, "-" for ids on stdin, or --query "<search>" [--all]; --threads, --dry-run):
  gmail archive|unarchive|mark-read|mark-unread|star|unstar <account> <ids...>
  gmail important|unimportant|spam|unspam|trash|untrash <account> <ids...>
  gmail label <account> <ids...> --add "Name" --remove "Name"
  gmail labels <account> [--counts] [--user]
  gmail label-create|label-delete <account> "<name>"
  gmail label-rename <account> "<old>" "<new>"
  gmail label-suggest <account> <messageId>

Accounts:
  gmail setup [--client <downloaded.json>]   checks the setup, says what's next
  gmail link [email] [--manual] [--read-only] [--with contacts,calendar]
  gmail token-store <account> keychain|file   where the login is kept
  gmail unlink <account> [--keep-access]     cancels the login at Google and removes it here

Filters and settings:
  gmail filters <account> [--xml]            filters-apply <account> <file> [--prune] [--dry-run]
  gmail filter-create <account> --from x --label L --archive ...   filter-delete, filter-test
  gmail signature <account> [--set ..]       mail-settings, imap|pop on|off, vacation-off

Backup:
  gmail backup <account> <folder> [--query ..] [--dry-run]   run again for just the changes
  gmail restore <account> <folder|file.mbox> [--label Restored]
  gmail export <account> --query ".." --mbox out.mbox | --eml folder

Watching:
  gmail watch "<search>" [--account a] [--timeout 30m] [--interval 30s] [--stream]
  gmail push-start <account> --topic projects/<p>/topics/<t> [--label INBOX]
  gmail push-stop <account>

Contacts, calendar, summaries (link with --with contacts,calendar):
  gmail contacts <account> "<name>"          calendars, events, event-add, event-delete
  gmail summarize <account> <threadId> [--last N]   uses your Anthropic API key
  gmail anthropic-key set [--keychain] | show | remove

Analytics:
  gmail top-senders <account> [--query "in:inbox"] [--scan 500] [--top 20] [--by domain]
  gmail stats <account>                message, folder and label totals
  gmail size <account> [--query ..]    how much space mail takes
  gmail profile <account>              address, totals, history id

Scripting:
  gmail schema                       every command, flag, format and exit code as JSON
  gmail completion zsh|bash|fish     a shell completion script to install
  gmail mcp                          run as an MCP server for AI agents (no send)
  gmail shell                        type commands interactively

Search covers every account unless you name one with --account.
An account can be the full address or a unique part of it, like "work".
Output is JSON. --format text|tsv|csv|ndjson|yaml, --fields a,b, --safe.
Exit codes: 0 ok, 1 error, 2 usage, 3 login, 4 not found, 5 rate limited, 6 Google, 7 watch timed out, 8 refused.
GMAIL_READ_ONLY=1 refuses changes; GMAIL_ALLOW=search,thread allows only those.`;
