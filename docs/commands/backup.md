# Backup and export

## backup

```sh
gmail backup <account> <folder> [--query "<search>"] [--max N] [--dry-run]
```

Saves every message (or every match) as an `.eml` file, with an index of labels. `--dry-run` says how much there is and roughly how big. Run it again later and a whole-mailbox backup only fetches what changed, using Gmail's history; a stopped run picks up where it left off.

```sh
gmail backup work ~/MailBackup --dry-run
gmail backup work ~/MailBackup
gmail backup work ~/Receipts --query "label:receipts"
```

A folder belongs to one account and one search.

## restore

```sh
gmail restore <account> <backup folder | folder of .eml | file.mbox> [--label Restored] [--inbox] [--dry-run]
```

Puts mail back into Gmail as received mail (never sent anywhere), labelled "Restored" and kept out of the inbox unless `--inbox`. A message that's already there (same Message-ID) is skipped, so it's safe to run twice.

## export

```sh
gmail export <account> --query "<search>" --mbox out.mbox
gmail export <account> --query "<search>" --eml folder [--max 1000]
```

An mbox file opens in Apple Mail, Thunderbird or mutt. It never overwrites an existing file.

## notmuch

```sh
gmail notmuch-sync <account> ~/Mail/work [--query "<search>"] [--max N] [--dry-run]
```

Keeps a maildir and a notmuch database in step with Gmail, both ways: labels become tags (starred is `flagged`, trash is `deleted`, your labels keep their names), and tags you change in notmuch go back up as labels. It uses its own notmuch config inside that folder.
