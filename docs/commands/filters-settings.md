# Filters and settings

Changing settings needs a login made with version 1.2 or later, which asks Google for basic settings access. Older logins can still read them; `gmail link <account>` again upgrades one.

## Filters as code

```sh
gmail filters work > filters.json                       # export (add --xml for Gmail's format)
# edit filters.json
gmail filters-apply work filters.json --dry-run          # see the diff
gmail filters-apply work filters.json [--prune]          # apply; --prune removes the rest
```

`filters-apply` also reads Gmail's own XML export.

## One filter at a time

```sh
gmail filter-create <account> --from x@y.com --label Work --archive
gmail filter-test <account> --from x@y.com                # how much existing mail it catches
gmail filter-delete <account> <filterId>...
```

Criteria: `--from --to --subject --query --not --has-attachment --larger --smaller`.
Actions: `--label --category --archive --mark-read --star --trash --important --never-important --never-spam`.

Filters that **forward** mail aren't supported: they would make Gmail send mail by itself.

## Settings

```sh
gmail signature <account> [--from alias] [--set "<html>" | --set-file sig.html]
gmail mail-settings <account>        # vacation reply, IMAP, POP, forwarding, language
gmail imap <account> on|off
gmail pop <account> on|off
gmail vacation-off <account>
```

All of them take `--dry-run`. Turning the vacation reply **on** and setting up auto-forwarding are left out on purpose.
