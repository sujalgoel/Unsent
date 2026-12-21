# Filters and settings

Changing settings needs a login made with version 1.2 or later, which asks Google for basic settings access. Older logins can still read them; `gmail link <account>` again upgrades one. Every command that changes something takes `--dry-run`.

## filters

```sh
gmail filters <account> > filters.json
```

Exports every filter, with label names, as a file you can edit. `--xml` gives Gmail's own export format.

## filters-apply

```sh
gmail filters-apply <account> filters.json --dry-run
```

Filters as code: shows what applying the file would change. Run it without `--dry-run` to apply. `--prune` also removes filters that aren't in the file. Gmail's XML export works as the file too.

## filter-create

```sh
gmail filter-create <account> --from x@y.com --label Work --archive
```

Criteria: `--from --to --subject --query --not --has-attachment --larger --smaller`.
Actions: `--label --category --archive --mark-read --star --trash --important --never-important --never-spam`.

Filters that **forward** mail aren't supported: they would make Gmail send mail by itself.

## filter-test

```sh
gmail filter-test <account> --from x@y.com
```

How much existing mail a filter would catch. Also takes `--id <filterId>` or `--file filters.json`.

## filter-delete

```sh
gmail filter-delete <account> <filterId>
```

Deletes one or more filters by id.

## signature

```sh
gmail signature <account> --set-file signature.html
```

Without `--set` or `--set-file` it shows the current signature. `--from alias` picks a send-as address.

## mail-settings

```sh
gmail mail-settings <account>
```

Vacation reply, IMAP, POP, auto-forwarding, forwarding addresses and language, read-only.

## imap

```sh
gmail imap <account> on
```

Turns IMAP access on or off.

## pop

```sh
gmail pop <account> off
```

Turns POP access on or off.

## vacation-off

```sh
gmail vacation-off <account>
```

Turns the vacation auto-reply off. There's no way to turn it **on** here: an auto-reply is Gmail sending mail by itself.
