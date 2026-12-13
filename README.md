# gmail-cli

[![check](https://github.com/sujalgoel/gmail-cli/actions/workflows/check.yml/badge.svg)](https://github.com/sujalgoel/gmail-cli/actions/workflows/check.yml)
[![npm](https://img.shields.io/npm/v/@sujalgoel/gmail-cli)](https://www.npmjs.com/package/@sujalgoel/gmail-cli)

Read and draft email across **all your Gmail accounts** from one command, through the official Gmail API.

```sh
gmail search "from:stripe newer_than:7d"          # every linked account at once
gmail thread work 19f1f193de0b7594 --text         # a whole conversation, readable
gmail draft work --reply 19f1f193de0b7594 --body-file reply.txt   # reply, filed inside that thread
```

It can read, search, download attachments and write drafts. **It cannot send.** There is no send command, the code refuses any send request before it reaches Google, and the permission it asks for (`gmail.modify`) doesn't include sending. You review each draft in Gmail and press Send yourself, which makes it safe to wire into scripts and automation.

## Why

- **Several inboxes, one search.** Personal, work and side-project accounts answer the same query together, newest first.
- **Replies land in the right thread.** Drafts carry the `In-Reply-To` and `References` headers and the thread id, so Gmail files them under the message you're answering.
- **No runtime dependencies.** Strict TypeScript compiled for Node 20+, making plain HTTPS calls to the Gmail REST API. No Google SDK.
- **Sign in once.** It uses OAuth refresh tokens from your own Google Cloud app (published, see setup), so there are no app passwords and no re-login every week.

## Install

```sh
npm install -g @sujalgoel/gmail-cli    # puts `gmail` on your PATH (Node 20+)
```

Or from source:

```sh
git clone https://github.com/sujalgoel/gmail-cli.git
cd gmail-cli
npm install         # also builds it
npm link
```

### One-time Google setup (about 5 minutes)

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project and **enable the Gmail API**.
2. Under **APIs & Services → OAuth consent screen**, choose _External_, then **Publish app** (status _In production_). You'll see an "unverified app" warning when signing in, which is fine for personal use. Leave it in _Testing_ and Google expires every login after 7 days.
3. Under **Credentials → Create credentials → OAuth client ID**, choose **Desktop app** and download the JSON.
4. Save it as `~/.config/gmail/client.json`.

### Link your accounts

```sh
gmail link                 # opens a Google sign-in link; pick an account, press Allow
gmail link me@work.com     # pre-selects that account
gmail accounts             # what's linked
```

Repeat `gmail link` for each account. Logins are stored in `~/.config/gmail/accounts/` (mode 600), never in the repo.

## Commands

| Command                                                                  | What it does                                                                                                          |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `gmail accounts`                                                         | List linked accounts                                                                                                  |
| `gmail search "<query>" [--account a] [--max 15]`                        | Gmail search syntax (`from:`, `subject:`, `has:attachment`, `newer_than:7d`, …). No `--account` searches all of them. |
| `gmail thread <account> <threadId>`                                      | Full conversation with plain-text bodies and attachment list                                                          |
| `gmail message <account> <messageId>`                                    | One message in full                                                                                                   |
| `gmail attachment <account> <messageId> <attachmentId> <filename> <dir>` | Save an attachment                                                                                                    |
| `gmail draft <account> --to a@b.com --subject "…" --body-file f.txt`     | New draft (`--cc`, `--bcc`, `--body "…"` also work)                                                                   |
| `gmail draft <account> --reply <messageId> --body-file f.txt`            | Reply draft inside that thread; recipient and subject are filled in                                                   |
| `gmail update-draft <account> <draftId> [same flags]`                    | Replace a draft's content                                                                                             |
| `gmail drafts <account>`                                                 | List drafts                                                                                                           |
| `gmail link [email]`                                                     | Link another account                                                                                                  |

`<account>` can be the full address or any unique part of it (`work`, `personal`). Output is JSON; add `--text` for a readable view. Every draft created or updated is logged to `~/.config/gmail/activity.log`.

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
