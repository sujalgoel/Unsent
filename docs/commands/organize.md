# Organize

```sh
gmail archive|unarchive|mark-read|mark-unread|star|unstar <account> <ids...>
gmail important|unimportant|spam|unspam|trash|untrash <account> <ids...>
gmail label <account> <ids...> --add "Name" --remove "Name"
```

Give the messages as ids, as `-` to read ids from stdin, or as `--query "<search>"` (add `--all` for every page). They're changed in batches of up to 1,000.

| Flag        | What it does                                                                               |
| ----------- | ------------------------------------------------------------------------------------------ |
| `--query`   | Act on every message matching this search. Matching nothing is fine: it reports 0 changed. |
| `--threads` | Treat the ids as threads.                                                                  |
| `--dry-run` | Show what would change, change nothing.                                                    |

```sh
gmail archive work --query "category:promotions older_than:30d" --dry-run
gmail search "from:newsletter" --account work --format tsv --fields id | tail -n +2 | gmail mark-read work -
```

Every change is logged to `~/.config/gmail/activity.log`.

## Labels

```sh
gmail labels <account> [--counts] [--user]
gmail label-create <account> "<name>"          # "Parent/Child" nests it
gmail label-rename <account> "<old>" "<new>"
gmail label-delete <account> "<name>"
gmail label-suggest <account> <messageId>
```

Gmail's own system labels (Inbox, Sent…) can't be renamed or deleted. `label-suggest` proposes labels for a message from the labels on up to 60 earlier messages from the same sender.
