# Organize

Every command here takes the messages as ids, as `-` to read ids from stdin, or as `--query "<search>"` (add `--all` for every page). They're changed in batches of up to 1,000, and every change is logged to `~/.config/gmail/activity.log`.

| Flag        | What it does                                                                               |
| ----------- | ------------------------------------------------------------------------------------------ |
| `--query`   | Act on every message matching this search. Matching nothing is fine: it reports 0 changed. |
| `--threads` | Treat the ids as threads.                                                                  |
| `--dry-run` | Show what would change, change nothing.                                                    |

## archive

```sh
unsent archive <account> --query "category:promotions older_than:30d"
```

Takes mail out of the inbox. `unarchive` puts it back.

## mark-read

```sh
unsent mark-read <account> <messageId>
```

`mark-unread` does the opposite. Ids can come from another command:

```sh
unsent search "from:newsletter" --account work --format tsv --fields id | tail -n +2 | unsent mark-read work -
```

## star

```sh
unsent star <account> <messageId>
```

`unstar` removes it.

## important

```sh
unsent important <account> <messageId>
```

`unimportant` removes the marker.

## spam

```sh
unsent spam <account> <messageId>
```

Reports as spam. `unspam` moves it back.

## trash

```sh
unsent trash <account> <messageId>
```

Moves to Trash. `untrash` brings it back.

## label

```sh
unsent label <account> <messageId> --add "Work" --remove "Later"
```

Adds and removes labels in one go.

## labels

```sh
unsent labels <account>
```

Every label. `--user` shows only yours, `--counts` adds message counts.

## label-create

```sh
unsent label-create <account> "Clients/Acme"
```

A slash nests it under a parent label.

## label-rename

```sh
unsent label-rename <account> "Old name" "New name"
```

Gmail's own labels (Inbox, Sent…) can't be renamed.

## label-delete

```sh
unsent label-delete <account> "Old label"
```

Gmail's own labels can't be deleted.

## label-suggest

```sh
unsent label-suggest <account> <messageId>
```

Proposes labels for a message from the labels on up to 60 earlier messages from the same sender.
