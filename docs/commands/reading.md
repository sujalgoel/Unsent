# Search and read

## search

```sh
gmail search "<gmail query>" [--account work] [--max 15] [--all] [--page-token t]
             [--headers List-Id,Message-ID] [--body] [--max-body 500] [--cache 5m]
```

Runs the query on **every linked account** unless you name one, newest first. The query is Gmail's own search syntax (`from:`, `newer_than:7d`, `has:attachment`, `label:`…).

| Flag                   | What it does                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `--account`            | Search one account.                                                                        |
| `--max`                | Messages per account (default 15, max 100).                                                |
| `--all`                | Follow every page, up to 2,000 per account.                                                |
| `--page-token`         | Continue where a search stopped (the token comes back in the results). Needs `--account`.  |
| `--headers`            | Add these headers to each result.                                                          |
| `--body`, `--max-body` | Add the message text, trimmed to that many characters.                                     |
| `--cache 5m`           | Reuse this search's result while it's younger than that. `gmail cache-clear` forgets them. |

Every result has a `link` that opens the thread in Gmail, in the right account.

## inbox, unread, today

```sh
gmail inbox | unread | today ["more terms"]
```

Shortcuts for common searches, with the same flags as `search`.

## thread and message

```sh
gmail thread <account> <threadId> [--max-body 500]
gmail message <account> <messageId> [more ids...] [--max-body 500]
gmail raw <account> <messageId> [--out file.eml]
```

`thread` returns the whole conversation; `message` one or more messages, with HTML turned into text when there's no plain version; `raw` the message exactly as Gmail stores it. Add `--text` (or `--format text`) for a readable view.

## Attachments

```sh
gmail attachments <account> <messageId|threadId> <dir> [--match "*.pdf"]
gmail attachment <account> <messageId> <attachmentId> <filename> <dir>
```

`attachments` downloads every file in a message or a whole thread, optionally only those matching a pattern. It never overwrites a file that's already there.
