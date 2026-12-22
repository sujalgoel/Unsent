# Search and read

## search

```sh
unsent search "from:stripe newer_than:7d"
```

Runs the query on **every linked account** unless you name one, newest first. The query is Gmail's own search syntax (`from:`, `newer_than:7d`, `has:attachment`, `label:`…). Every result has a `link` that opens the thread in Gmail, in the right account.

| Flag                   | What it does                                                                                |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| `--account work`       | Search one account.                                                                         |
| `--max 15`             | Messages per account (default 15, max 100).                                                 |
| `--all`                | Follow every page, up to 2,000 per account.                                                 |
| `--page-token t`       | Continue where a search stopped (the token comes back in the results). Needs `--account`.   |
| `--headers List-Id`    | Add these headers to each result (comma-separated).                                         |
| `--body`, `--max-body` | Add the message text, trimmed to that many characters.                                      |
| `--cache 5m`           | Reuse this search's result while it's younger than that. `unsent cache-clear` forgets them. |

## inbox

```sh
unsent inbox
```

Your inbox across every account. Takes the same flags as `search`, and extra search terms: `unsent inbox "from:boss"`.

## unread

```sh
unsent unread
```

Unread mail across every account.

## today

```sh
unsent today
```

Everything that arrived today.

## thread

```sh
unsent thread <account> <threadId>
```

The whole conversation. `--max-body 500` trims long messages; `--text` gives a readable view.

## message

```sh
unsent message <account> <messageId>
```

One message, or several (`unsent message work id1 id2`). HTML is turned into text when there's no plain version.

## raw

```sh
unsent raw <account> <messageId> --out message.eml
```

The message exactly as Gmail stores it. Without `--out` it prints it.

## attachments

```sh
unsent attachments <account> <messageId|threadId> ~/Downloads/files
```

Downloads every file in a message or a whole thread. `--match "*.pdf"` keeps only matching names. It never overwrites a file that's already there.

## attachment

```sh
unsent attachment <account> <messageId> <attachmentId> <filename> ~/Downloads
```

Downloads one file, by the attachment id that `message` shows.
