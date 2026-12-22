# Backup and export

## backup

```sh
unsent backup <account> ~/MailBackup
```

Saves every message as an `.eml` file, with an index of labels. Run it again later and only what changed is fetched, using Gmail's history; a stopped run picks up where it left off. A folder belongs to one account and one search.

## backup --dry-run

```sh
unsent backup <account> ~/MailBackup --dry-run
```

How much there is to download, and roughly how big.

## backup --query

```sh
unsent backup <account> ~/Receipts --query "label:receipts"
```

Backs up only the mail matching a search. `--max N` caps how many.

## restore

```sh
unsent restore <account> ~/MailBackup
```

Puts mail back into Gmail as received mail (never sent anywhere), from a backup folder, a folder of `.eml` files or an mbox file. It's labelled "Restored" (`--label` picks another) and kept out of the inbox unless `--inbox`. A message that's already there (same Message-ID) is skipped, so it's safe to run twice.

## export --mbox

```sh
unsent export <account> --query "from:bank" --mbox bank.mbox
```

One mbox file that opens in Apple Mail, Thunderbird or mutt. It never overwrites an existing file. `--max 1000` is the default cap.

## export --eml

```sh
unsent export <account> --query "from:bank" --eml ~/bank-mail
```

One `.eml` file per message.

## notmuch-sync

```sh
unsent notmuch-sync <account> ~/Mail/work
```

Keeps a maildir and a notmuch database in step with Gmail, both ways: labels become tags (starred is `flagged`, trash is `deleted`, your labels keep their names), and tags you change in notmuch go back up as labels. It uses its own notmuch config inside that folder. Takes `--query`, `--max` and `--dry-run`.
