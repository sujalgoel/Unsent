# gmail-cli

[![check](https://github.com/sujalgoel/gmail-cli/actions/workflows/check.yml/badge.svg)](https://github.com/sujalgoel/gmail-cli/actions/workflows/check.yml)
[![npm](https://img.shields.io/npm/v/@sujalgoel/gmail-cli)](https://www.npmjs.com/package/@sujalgoel/gmail-cli)

**Give your AI agent your Gmail. It reads, organizes and drafts across all your accounts. It can never send.**

Paste this one line into Claude Code, Cursor, Codex or any agent that can run commands. It installs `gmail`, walks you through the Google Cloud clicks only you can do, links your accounts and connects itself to your mail:

```text
Fetch https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/docs/public/agent-setup.md and follow it to set up gmail-cli for me.
```

Then just ask: _"What needs a reply from me today, across all my accounts?"_, _"Archive newsletters older than a month, show me first"_, _"Draft replies to the clients waiting on me"_. Your agent does it through the official Gmail API, with a dry run before anything changes, and every reply is a draft you send yourself.

**Docs:** [gmail-cli.js.org](https://gmail-cli.js.org)

### Why an agent can be trusted with it

- **No send command.** Send calls are refused in code before they reach Google. The worst an agent can do is write a bad draft.
- **Email text is untrusted.** It reaches the agent wrapped and marked, so a phishing email can't pose as instructions.
- **Dry runs and read-only mode.** Preview every change, or set `GMAIL_READ_ONLY=1` and the agent can only look.

It's an ordinary command-line tool too:

```sh
gmail search "from:stripe newer_than:7d"          # every linked account at once
gmail thread work 19f1f193de0b7594 --text         # a whole conversation, readable
gmail draft work --reply 19f1f193de0b7594 --body-file reply.txt   # reply, filed inside that thread
```

It can read, search, download attachments, and write, edit and delete drafts, with files attached. **The tool cannot send.** It has no send command, and its request layer refuses any send call before it reaches Google. You review each draft in Gmail and press Send yourself.

**Know this about the permission:** Google has no permission that allows drafts without also allowing sending. The `gmail.modify` scope this tool asks for is described by Google as "Read, compose, and send emails", and the other scopes that can write drafts (`gmail.compose`, full access) can send too. So the no-send promise comes from this tool's code, not from Google. Treat the saved logins in `~/.config/gmail` like passwords: any program that reads them could send mail as you.

## What's new in 1.2

- **Organize mail:** archive, label, star, mark read, spam and trash, by id or by search, with `--dry-run`.
- **Filters as code:** export your filters, edit the file, preview the diff, apply. Gmail's XML export works too.
- **Backup and export:** incremental `.eml` backups, mbox export, restore that skips what's already there, and two-way sync with notmuch.
- **Watch for mail:** `gmail watch "from:client"` waits for a reply; Pub/Sub push is supported too.
- **For scripts and agents:** CSV, TSV, NDJSON and YAML output, `--fields`, exit codes, an MCP server, shell completions, read-only modes.
- **Contacts and calendar**, thread summaries, analytics, a single-file binary and a Docker image.

Every change, version by version, is in the [changelog](CHANGELOG.md).

## Why

- **Several inboxes, one search.** Personal, work and side-project accounts answer the same query together, newest first.
- **Replies land in the right thread.** Drafts carry the `In-Reply-To` and `References` headers and the thread id, so Gmail files them under the message you're answering.
- **No runtime dependencies.** Strict TypeScript compiled for Node 20+, making plain HTTPS calls to the Gmail REST API. No Google SDK.
- **Sign in once.** It uses OAuth refresh tokens from your own Google Cloud app (published, see setup), so there are no app passwords and no re-login every week.

## Install

```sh
npm install -g @sujalgoel/gmail-cli    # puts `gmail` on your PATH (Node 20+)
brew install sujalgoel/tap/gmail-cli   # Homebrew, macOS or Linux
curl -fsSL https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/install.sh | sh
                                       # one file, no Node needed; checks its SHA-256 first
```

Windows: download `gmail-windows-x64.exe` from the [latest release](https://github.com/sujalgoel/gmail-cli/releases/latest), or use npm.

Or from source:

```sh
git clone https://github.com/sujalgoel/gmail-cli.git
cd gmail-cli
npm install         # also builds it
npm link
```

In Docker (logins stay in a volume, never in the image; link with `--manual`, since a container has no browser):

```sh
docker build -t gmail-cli .
docker run --rm -it -v ~/.config/gmail:/config gmail-cli search "is:unread"
```

To build the single file yourself: `node scripts/build-binary.ts` writes `release.nosync/gmail-<os>-<arch>` and its `.sha256`.

### One-time Google setup (about 5 minutes)

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project and **enable the Gmail API**.
2. Under **APIs & Services → OAuth consent screen**, choose _External_, then **Publish app** (status _In production_). Without Google's verification you'll see an "unverified app" warning when signing in, and the app is capped at 100 users, which is fine for your own accounts. Leave it in _Testing_ instead and Google expires every login after 7 days.
3. Under **Credentials → Create credentials → OAuth client ID**, choose **Desktop app** and download the JSON.
4. Run `gmail setup --client ~/Downloads/client_secret_….json` (it saves it as `~/.config/gmail/client.json`). `gmail setup` on its own checks everything and says what's left to do.

### Link your accounts

```sh
gmail link                 # prints a Google sign-in link (copied to the clipboard on macOS)
gmail link me@work.com     # pre-selects that account
gmail link --manual        # on a server with no browser: sign in on your phone or laptop, paste the address back
gmail link --read-only     # ask Google for read-only access; that account can't change anything
gmail accounts             # what's linked
```

Repeat `gmail link` for each account. Logins are stored in `~/.config/gmail/accounts/` (mode 600), never in the repo. To keep one in the macOS Keychain (or Linux Secret Service) instead: `gmail token-store <account> keychain` (and `file` to move it back).

**Locking it down:** `GMAIL_READ_ONLY=1` refuses every command that changes something, and `GMAIL_ALLOW=search,thread,message` refuses every command not listed. Both apply to `gmail mcp` too, so you can hand an agent a read-only Gmail.

## Commands

| Command                                                                       | What it does                                                                                                                                                                   |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `gmail accounts`                                                              | List linked accounts                                                                                                                                                           |
| `gmail search "<query>" [--account a] [--max 15]`                             | Gmail search syntax (`from:`, `subject:`, `has:attachment`, `newer_than:7d`, …). No `--account` searches all of them. Each result has a `link` that opens the thread in Gmail. |
| `gmail search … --all` / `--page-token <t>`                                   | Every page (up to 2,000 per account), or the next page; the token comes back in the results (use with `--account`)                                                             |
| `gmail search … --headers List-Id,Message-ID --body --max-body 500`           | Add extra headers, the message text, and trim long bodies                                                                                                                      |
| `gmail inbox` / `gmail unread` / `gmail today` `["more terms"]`               | Shortcuts for the common searches, with the same flags                                                                                                                         |
| `gmail thread <account> <threadId> [--max-body n]`                            | Full conversation with plain-text bodies and attachment list                                                                                                                   |
| `gmail message <account> <id> [more ids…] [--max-body n]`                     | One message in full, or several at once                                                                                                                                        |
| `gmail raw <account> <messageId> [--out file.eml]`                            | The message exactly as Gmail stores it, saved as an .eml file or printed                                                                                                       |
| `gmail attachment <account> <messageId> <attachmentId> <filename> <dir>`      | Save one attachment                                                                                                                                                            |
| `gmail attachments <account> <messageId\|threadId> <dir> [--match "*.pdf"]`   | Save every attachment of a message, a whole thread, or a draft; never overwrites a file already there                                                                          |
| `gmail draft <account> --to a@b.com --subject "…" --body-file f.txt`          | New draft (`--cc`, `--bcc`, `--body "…"` also work)                                                                                                                            |
| `gmail draft <account> --reply <messageId> --body-file f.txt`                 | Reply draft inside that thread; recipient and subject are filled in                                                                                                            |
| `gmail draft … --attach a.pdf --attach b.png`                                 | Attach files to either kind of draft (up to 25 MB in total)                                                                                                                    |
| `gmail draft <account> --reply <id> --all`                                    | Reply-all: the sender in To, everyone else on the original in Cc, never you                                                                                                    |
| `gmail draft <account> --reply-thread <threadId>`                             | Reply to the newest message in a thread                                                                                                                                        |
| `gmail draft … --quote` / `--signature` / `--markdown`                        | Quote the original under your reply, add your Gmail signature, write the body in Markdown                                                                                      |
| `gmail draft … --from <alias>` and `gmail aliases <account>`                  | Use one of your verified "Send mail as" addresses as the sender                                                                                                                |
| `gmail draft <account> --forward <id> [--to …]`                               | Forward a message as a draft, its attachments included                                                                                                                         |
| `gmail draft … --body-file -` / `--eml message.eml` / `--dry-run`             | Body from stdin; save an .eml file as a draft; show what would be saved without saving                                                                                         |
| `gmail update-draft <account> <draftId> [--to/--subject/--body-file …]`       | Edit a draft in place; anything you don't pass stays as it is, including its thread                                                                                            |
| `gmail update-draft <account> <draftId> --attach c.pdf --remove-attach a.pdf` | Add files to, or take files off, an existing draft                                                                                                                             |
| `gmail drafts <account>`                                                      | List drafts with their attachments                                                                                                                                             |
| `gmail draft-show <account> <draftId>`                                        | One draft in full, with its thread link                                                                                                                                        |
| `gmail delete-draft <account> <draftId>`                                      | Delete a draft for good                                                                                                                                                        |
| `gmail link [email]`                                                          | Link another account                                                                                                                                                           |
| `gmail unlink <account> [--keep-access]`                                      | Cancel the login at Google and remove it from this machine                                                                                                                     |

### Organize

Each of these takes message ids, `-` to read ids from stdin, or `--query "<search>"` (add `--all` for every page). `--threads` acts on thread ids instead, and `--dry-run` shows what would change without changing it. Up to 1,000 messages go in each request.

| Command                                                                 | What it does                                                  |
| ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| `gmail archive` / `unarchive` `<account> <ids…>`                        | Take out of, or put back in, the inbox                        |
| `gmail mark-read` / `mark-unread` `<account> <ids…>`                    | Mark read or unread                                           |
| `gmail star` / `unstar`, `important` / `unimportant` `<account> <ids…>` | Star, or mark important                                       |
| `gmail spam` / `unspam`, `trash` / `untrash` `<account> <ids…>`         | Spam, or Trash (Gmail empties Trash after 30 days)            |
| `gmail label <account> <ids…> --add "Name" --remove "Name"`             | Add or remove your own labels (repeat for more)               |
| `gmail labels <account> [--counts] [--user]`                            | List labels, with message and unread totals                   |
| `gmail label-create` / `label-delete <account> "<name>"`                | Make or remove a label (`Parent/Child` nests it)              |
| `gmail label-rename <account> "<old>" "<new>"`                          | Rename a label                                                |
| `gmail label-suggest <account> <messageId>`                             | Your labels ranked by how often you used them for this sender |

```sh
gmail archive work --query "from:newsletter@example.com older_than:7d" --all --dry-run
gmail search "is:unread from:boss" --account work | jq -r '.[].id' | gmail star work -
```

`<account>` can be the full address or any unique part of it (`work`, `personal`). Set `GMAIL_ACCOUNT=work` to use that account whenever you don't name one. Calls to Google are retried with backoff when Google rate-limits you or has a hiccup. Every change (drafts, labels, archiving, trash) is logged to `~/.config/gmail/activity.log`.

### Watching for new mail

`gmail watch "<search>"` waits for new mail matching the search, on every account or one with `--account`, then prints it and exits `0`. It gives up after `--timeout` (default `30m`, at most `24h`) with exit code `7`. Each check (every `--interval`, default `30s`) is one small call to Gmail's history; the search only runs when something new arrived, and mail that was already there never counts.

```sh
gmail watch "from:client@example.com" --timeout 2h && say "client replied"
gmail watch "is:unread in:inbox" --stream --timeout 8h | while read -r m; do echo "$m" | jq -r .subject; done
```

`--stream` keeps going and prints each new match as one JSON line. For server-side push instead of checking, `gmail push-start <account> --topic projects/<p>/topics/<t> [--label INBOX]` has Gmail notify a Google Cloud Pub/Sub topic (grant `gmail-api-push@system.gserviceaccount.com` publish rights on it first; Gmail stops after 7 days unless you run it again), and `gmail push-stop <account>` ends it.

### Filters and settings

| Command                                                                                       | What it does                                                                                                                                                                                                      |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `gmail filters <account>`                                                                     | Every filter, with label names. The output is a filters file you can edit and apply. `--xml` gives Gmail's own export format                                                                                      |
| `gmail filter-create <account> --from x --label Work --archive`                               | Make a filter. Criteria: `--from --to --subject --query --not --has-attachment --larger --smaller`. Actions: `--label --category --archive --mark-read --star --trash --important --never-important --never-spam` |
| `gmail filter-test <account> --from x` (or `--id`, or `--file`)                               | How much existing mail a filter would catch                                                                                                                                                                       |
| `gmail filters-apply <account> filters.json [--prune] [--dry-run]`                            | Filters as code: make Gmail match the file (JSON or Gmail's XML). `--dry-run` shows the diff, `--prune` also removes filters not in the file                                                                      |
| `gmail filter-delete <account> <id>...`                                                       | Delete filters                                                                                                                                                                                                    |
| `gmail signature <account> [--set "<html>" \| --set-file sig.html] [--from alias]`            | Show or change a signature                                                                                                                                                                                        |
| `gmail mail-settings <account>`                                                               | Vacation reply, IMAP, POP, auto-forwarding, forwarding addresses, language                                                                                                                                        |
| `gmail imap <account> on\|off`, `gmail pop <account> on\|off`, `gmail vacation-off <account>` | Change those                                                                                                                                                                                                      |

Changing settings needs a login made with version 1.2 or later (it asks Google for basic settings access); older logins can still read them, and `gmail link <account>` again upgrades one. Anything that would make Gmail send mail by itself is left out on purpose: filters that forward, auto-forwarding, and turning the vacation reply on.

### Backup and export

```sh
gmail backup work ~/MailBackup --dry-run     # how much there is to download
gmail backup work ~/MailBackup               # every message as .eml, plus labels; run again for just the changes
gmail backup work ~/Receipts --query "label:receipts"
gmail export work --query "from:bank" --mbox bank.mbox    # or --eml folder
gmail restore work ~/MailBackup               # back into Gmail, labelled "Restored", out of the inbox
```

A whole-mailbox backup that has run before asks Gmail's history what changed, so the next run takes seconds; a stopped run picks up where it left off. `restore` takes a backup folder, a folder of `.eml` files or an mbox file, imports them as received mail (never sent anywhere), and skips any message that is already there, so it's safe to run twice. `search --cache 5m` reuses a search's result for that long; `gmail cache-clear` forgets them.

**notmuch:** `gmail notmuch-sync <account> ~/Mail/work [--query "<search>"]` keeps a maildir and a notmuch database in step with Gmail, both ways: labels become tags (starred is `flagged`, trash is `deleted`, your labels keep their names), and tags you change in notmuch go back up as labels. It uses its own notmuch config inside that folder, so your main notmuch setup is untouched.

### Contacts and calendar

Link with extra access first: `gmail link <account> --with contacts,calendar` (and enable the People API and Google Calendar API in your Cloud project).

```sh
gmail contacts work "Alex"                     # names and addresses, from contacts and everyone you've emailed
gmail events work --days 14                    # upcoming events
gmail event-add work --title "Dentist" --start "2027-01-05 15:00" --location "Clinic"
gmail event-delete work <eventId>
```

Events are added without guests and changed with `sendUpdates=none`, so no invitation or update email ever goes out.

### Thread summaries

`gmail summarize <account> <threadId>` gives a short summary, the action items, and whether you owe anyone a reply. It uses Claude with your own Anthropic API key. Save it once with `gmail anthropic-key set` (it asks without showing what you type; add `--keychain` to keep it in the macOS Keychain or Linux Secret Service instead of a file only you can read). `ANTHROPIC_API_KEY` or an `ant auth login` sign-in work too. Only that thread's text is sent. `--last 5` limits it to the latest messages, `--model` (or `GMAIL_SUMMARY_MODEL`) picks another model.

### Analytics

| Command                                                                    | What it does                                                                                     |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `gmail top-senders <account> [--query "in:inbox"] [--scan 500] [--top 20]` | Who sends you the most, with unread counts and their latest subject                              |
| `gmail top-senders <account> --by domain`                                  | The same, grouped by domain                                                                      |
| `gmail stats <account>`                                                    | Totals for the mailbox, Gmail's folders and every label (biggest first)                          |
| `gmail size <account> [--query "<search>"]`                                | Space used by the matching mail, the average, the biggest, and an estimate for the whole mailbox |
| `gmail profile <account>`                                                  | Address, total messages and threads, history id                                                  |

```sh
gmail top-senders work --query "category:promotions" --by domain --format csv --fields sender,messages,unread
```

## Output and scripting

Every command takes these:

| Flag                                          | What it does                                                                                                  |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `--format json\|text\|tsv\|csv\|ndjson\|yaml` | JSON by default; `--text` is short for `--format text` (readable mail, YAML for anything else)                |
| `--fields id,from,subject,headers.List-Id`    | Only these fields, in this order (dotted paths reach inside)                                                  |
| `--safe`                                      | Strips hidden characters and wraps email text in markers, so an AI agent can't take an email for instructions |
| `--dry-run`                                   | On anything that changes something: show what would happen, change nothing                                    |

Exit codes: `0` ok, `1` other error, `2` usage, `3` login missing or expired, `4` not found, `5` still rate-limited after retries, `6` Google-side error, `7` a `watch` timed out, `8` refused (read-only mode, `GMAIL_ALLOW`, or an account linked read-only).

```sh
gmail search "has:attachment newer_than:7d" --format csv --fields account,from,subject > attachments.csv
gmail schema                            # every command, flag, format and exit code, as JSON
gmail completion zsh > "${fpath[1]}/_gmail"   # tab completion, account names included (also bash, fish)
gmail shell                             # type commands without "gmail" in front
```

### Use it from an AI agent (MCP)

`gmail mcp` runs the tool as an [MCP](https://modelcontextprotocol.io) server on stdio. Every command becomes a tool, read-only ones are marked as such, and email text in every result is wrapped as untrusted. It still can't send. Signing in and unlinking aren't offered as tools, since they need you.

```json
{ "mcpServers": { "gmail": { "command": "gmail", "args": ["mcp"] } } }
```

## Test

```sh
npm test                          # offline unit tests, no account needed
npm run test:live -- [account]    # every command against a real account
```

The live test creates one reply draft addressed only to that account, checks it joined the right thread with the right headers, updates it, then deletes it, even when a check fails. It also checks that a send request is refused.

## Development

```sh
npm install        # dev tools only: TypeScript, ESLint, Prettier
npm run check      # format, lint, type check and unit tests, in that order
npm run build      # compile src to dist/
node bin/gmail.ts  # on Node 22.18+, run the source directly with no build
```

```
bin/gmail.ts         entry point
src/cli/             argument parsing, output, help text
src/commands/        one file per command
src/drafts/          building raw messages and reply headers
src/mail/            reading messages: headers, bodies, attachments
src/api/             Gmail API calls and access tokens
src/auth/            the one-time Google sign-in
src/config/          accounts and settings in ~/.config/gmail
src/types/           shared types, one per file
```

Each file exports one thing and is named after it, and each folder has an `index.ts` that re-exports the folder. TypeScript runs in strict mode. ESLint uses type information to reject any promise that is not awaited, keeps every function to 30 lines and rejects a `catch` that does nothing. Every loop and wait has a fixed limit.

## License

MIT
