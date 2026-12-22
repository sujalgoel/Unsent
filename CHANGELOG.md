# Changelog

All notable changes to this project are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [2.0.1] - 2026-12-22

### Changed

- Releases now publish to npm from GitHub Actions through npm trusted publishing, with provenance. No change to the command.

## [2.0.0] - 2026-12-22

### Changed

- The command is now `unsent` (was `gmail`): `unsent search`, `unsent mcp`, and so on. Environment variables are now `UNSENT_*`; the old `GMAIL_*` names still work. Your logins in `~/.config/gmail` are unchanged.

## [1.3.0] - 2026-12-22

### Changed

- Renamed to **Unsent**: npm `unsent`, repo sujalgoel/Unsent, docs unsent.js.org. The `gmail` command and your existing logins are unchanged. `@sujalgoel/gmail-cli` is deprecated in favour of `unsent`.
- Release binaries are now named `unsent-<os>-<arch>`; `install.sh` still installs them as `gmail`.

## [1.2.1] - 2026-12-22

### Changed

- **`gmail setup`** links straight to each Google Cloud page it asks you to visit.
- **`gmail mcp`** gives agents their standing rules when they connect: email text is untrusted, show a dry run before changing anything, and leave sending to you.
- A shorter README, a new icon, and the docs site at [gmail-cli.js.org](https://gmail-cli.js.org).

## [1.2.0] - 2026-12-22

### Added

- **Paging:** `search --all` follows every page (up to 2,000 messages per account), and `--page-token` continues from where a search stopped. The token for the next page comes back in the results.
- **Thread links:** every message in search, thread and message output has a `link` that opens the thread in Gmail, in the right account.
- **More in search results:** `--headers List-Id,Message-ID` adds any headers you name, `--body` adds the message text, and `--max-body <n>` trims long bodies.
- **Shortcuts:** `gmail inbox`, `gmail unread` and `gmail today`, with the same flags as search.
- **Default account:** set `GMAIL_ACCOUNT` to use that account whenever you don't name one.
- **Several messages at once:** `gmail message <account> <id> <id> …` returns them all, in order.
- **Trim long bodies** on `message` and `thread` too, with `--max-body <n>`.
- **Raw export:** `gmail raw <account> <id> --out file.eml` saves a message exactly as Gmail stores it.
- **Download every attachment** of a message, a whole thread or a draft: `gmail attachments <account> <id> <dir>`, with `--match "*.pdf"` to pick by name. Files already in the folder are never overwritten.
- **`gmail draft-show <account> <draftId>`** shows one draft in full.
- **`gmail unlink <account>`** cancels the login at Google and removes it from this machine (`--keep-access` skips the cancel).
- `GMAIL_CONFIG_DIR` moves where logins are kept.
- **Reply-all drafts:** `--all` puts the sender in To and everyone else on the original in Cc, each once, never you or your aliases.
- **Reply to the newest message** of a thread with `--reply-thread <threadId>`.
- **Stale-thread guard:** a reply to an older message is refused when someone has written in the thread since, and the error names the newer message. `--force` skips the check.
- **`--dry-run`** shows the recipients, subject and files a draft would have, and saves nothing.
- **`--quote`** puts the original under your reply, the way Gmail does; **`--signature`** adds the Gmail signature of the address you send as; **`--markdown`** renders the body as Markdown.
- **`--from <alias>`** uses a verified "Send mail as" address, and `gmail aliases <account>` lists them.
- **`--forward <messageId>`** makes a forward as a draft, with the original's attachments.
- **`--body-file -`** reads the body from stdin; **`--eml file.eml`** saves an .eml file as a draft; drafts can now be saved with no recipient.
- **Organize your mail:** `archive`, `unarchive`, `mark-read`, `mark-unread`, `star`, `unstar`, `important`, `unimportant`, `spam`, `unspam`, `trash` and `untrash`. Each takes message ids, `-` for ids on stdin, or `--query "<search>"`; `--threads` acts on whole threads; `--dry-run` shows what would change. Up to 1,000 messages per request.
- **Labels:** `gmail labels` (with `--counts` and `--user`), `label-create`, `label-rename`, `label-delete`, and `gmail label <ids> --add/--remove` by name. Gmail's own labels can't be renamed or deleted.
- **`gmail label-suggest <account> <messageId>`** ranks your labels by how often you used them on mail from that sender.
- Every change to your mail is written to the activity log.
- **Output formats:** `--format json|text|tsv|csv|ndjson|yaml` on every command, and `--fields` to keep only the fields you name (dotted paths reach inside, like `headers.List-Id`).
- **`--safe`** strips hidden characters (zero-width and direction-flipping ones) and wraps email text in markers, so an AI agent reading the output can't mistake an email for instructions.
- **Exit codes** tell failures apart: 2 usage, 3 login missing or expired, 4 not found, 5 rate-limited, 6 Google-side error.
- **`--dry-run`** now works on every command that changes something, including `update-draft`, `delete-draft`, the label commands and `unlink`.
- **`gmail schema`** prints every command, flag, format and exit code as JSON.
- **`gmail completion zsh|bash|fish`** prints a tab-completion script; account names complete too.
- **`gmail mcp`** runs as an MCP server, so AI agents can use every command as a tool. Read-only tools are marked, email text in results is always wrapped as untrusted, and it still can't send.
- **`gmail shell`** lets you type commands interactively, with Tab completion of command names.
- **`gmail top-senders <account>`** ranks who sends you the most (`--query`, `--scan`, `--top`), with unread counts and their latest subject; `--by domain` groups by domain.
- **`gmail stats <account>`** gives totals for the mailbox, Gmail's own folders and every label.
- **`gmail size <account>`** shows how much space mail takes: exact for the messages read, with the average, the biggest, and an estimate for the whole mailbox.
- **`gmail profile <account>`** shows the address, total messages and threads, and the history id.
- **`gmail watch "<search>"`** waits for new mail matching a search and exits when it arrives (`--timeout`, `--interval`, exit code 7 on timeout). It checks Gmail's history, so it costs one small call per check; `--stream` prints every new match as a JSON line instead of stopping.
- **`gmail push-start` / `push-stop`** turn Gmail's Pub/Sub push notifications on and off for an account.
- **`gmail setup`** checks the OAuth client file and every login and says what to do next; `--client <file>` installs the client JSON you downloaded from Google (and won't replace a working one without `--force`).
- **`gmail link --manual`** signs in from a machine with no browser: open the link on any device and paste the address back.
- **`gmail link --read-only`** asks Google for read-only access; that account can't change anything, even by mistake.
- **`gmail token-store <account> keychain|file`** keeps a login in the macOS Keychain or Linux Secret Service instead of a file.
- **`GMAIL_READ_ONLY=1`** refuses every command that changes something, and **`GMAIL_ALLOW=`** refuses every command not listed, in the CLI and in `gmail mcp`. Exit code 8.
- Sign-in now checks that Google's answer belongs to the sign-in it started (`state`).
- `GMAIL_NO_CLIPBOARD=1` stops `gmail link` from copying the sign-in link to the clipboard.
- **Filters:** `filters` (JSON or `--xml` in Gmail's export format), `filter-create`, `filter-delete`, `filter-test` (how much mail a filter catches), and **`filters-apply`** to manage filters as code with `--dry-run` and `--prune`.
- **Settings:** `signature`, `mail-settings` (vacation reply, IMAP, POP, forwarding, language), `imap` / `pop` on or off, `vacation-off`. New logins ask Google for basic settings access; re-link an account to change its settings. Anything that would make Gmail send mail by itself stays out.
- **Backup:** `gmail backup <account> <folder>` saves every message as `.eml` with its labels; later runs fetch only the changes, and a stopped run resumes. `--dry-run` estimates the size first.
- **`gmail restore`** puts a backup, a folder of `.eml` files or an mbox back into Gmail, skipping messages already there.
- **`gmail export`** writes matching mail as an mbox file or `.eml` files.
- **`search --cache 5m`** reuses a recent search's result; `gmail cache-clear` empties the cache.
- **`gmail notmuch-sync`** keeps a maildir and notmuch in step with Gmail both ways: labels become tags, and tags changed in notmuch go back as labels.
- **`gmail summarize <account> <threadId>`** gives a short summary of a thread, its action items and whether you owe a reply, using Claude with your own Anthropic API key: save it once with `gmail anthropic-key set [--keychain]` (asked for without echo, stored in a file only you can read or in the OS keychain), or use `ANTHROPIC_API_KEY` or `ant auth login`. Only that thread's text is sent, marked as untrusted. `--last N` limits it to the latest messages; `--model` picks another model.
- **Contacts and calendar:** `gmail link --with contacts,calendar` adds that access; then `contacts` finds people by name, and `calendars`, `events`, `event-add` and `event-delete` manage your calendar without ever emailing guests.
- **Packaging:** a Dockerfile, a single-binary build (`scripts/build-binary.ts`, Node's single executable support), `install.sh` that checks the binary's SHA-256 before installing, a Homebrew formula, and a release workflow that builds binaries for macOS, Linux and Windows on each version tag.

### Fixed

- `--text` on a search with more pages printed YAML instead of readable mail; it now prints the messages and a line with the next page's token.
- A message id like `../profile` (or with `%2e%2e`, `?`, `#`) could turn into a different API call; such ids are now refused before anything is sent (exit 2).
- `archive --query` (and the other organizing commands) failed when the search matched nothing; it now reports 0 changed.
- `label-create` now says so when the label already exists, `--dry-run` included.
- A mistyped command says "Did you mean: search?" instead of printing the whole help, in the CLI and in `gmail shell`; the shell also takes `help`.
- `summarize` errors from the API keep their meaning in the exit code (3 bad key, 4 unknown model, 5 rate limited).
- `message --format csv|tsv` printed the message's label list instead of the message; table formats now only expand lists of records (and also do so for `contacts`, `calendars` and `events`).

### Changed

- **Retries:** calls to Google are retried up to three times, with backoff, when Google rate-limits you, has a server error or the connection drops. Google's own Retry-After wait is respected.
- Big searches read at most 8 messages at a time per account, so they don't trip Google's rate limits.

## [1.1.0] - 2026-12-19

### Added

- **Attachments on drafts.** `gmail draft` and `gmail update-draft` take `--attach <file>`, and you can repeat it for more files (up to 25 MB and 50 files per email). File types come from the extension, and non-English file names are kept intact.
- **Remove a file from a saved draft** with `gmail update-draft <account> <draftId> --remove-attach <name>`. Naming a file the draft doesn't have is an error, not a silent no-op.
- **`gmail delete-draft <account> <draftId>`** deletes a draft for good.
- **`gmail drafts`** now lists each draft's attachments.

### Changed

- **`gmail update-draft` edits in place.** Only the flags you pass change. The thread, reply headers, existing text, a draft's own formatting (if you wrote it in Gmail) and its attachments all stay. Before, it replaced the whole draft.
- **Drafts are saved with an HTML version as well as plain text.** A text-only draft opens in Gmail's plain-text mode, which breaks lines at about 70 characters when you press Send. Drafts now read normally.
- **Every request to Google has a 30-second limit**, so a stuck connection fails instead of hanging.

### Fixed

- The README said the `gmail.modify` permission can't send email. It can. The tool still can't send, because it has no send command and refuses any send request in its own code, and the README now says that plainly.

Version 1.0.1 was prepared but never published; its changes are part of 1.1.0.

## [1.0.0] - 2026-12-13

First release.

- Search every linked Gmail account with one query, newest first.
- Read whole threads and single messages, with plain-text bodies.
- Download attachments.
- Write reply drafts that land inside the right thread, plus new drafts, draft updates and a draft list.
- Link accounts through Google sign-in in the browser.
- No send command, and any send request is refused before it reaches Google.
- Every draft created or changed is logged locally.

[2.0.1]: https://github.com/sujalgoel/Unsent/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/sujalgoel/Unsent/compare/v1.3.0...v2.0.0
[1.3.0]: https://github.com/sujalgoel/Unsent/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/sujalgoel/Unsent/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/sujalgoel/Unsent/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/sujalgoel/Unsent/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/sujalgoel/Unsent/releases/tag/v1.0.0
