# Analytics

## top-senders

```sh
unsent top-senders <account>
```

Who sends you the most, with unread counts and their latest subject. `--query` picks the mail (default `in:inbox`), `--scan 500` how many recent messages to read, `--top 20` how many senders to show.

## top-senders --by domain

```sh
unsent top-senders <account> --query "category:promotions" --by domain --format csv
```

The same, grouped by domain, here as a spreadsheet.

## stats

```sh
unsent stats <account>
```

Totals for the mailbox, Gmail's folders, and every label, biggest first.

## size

```sh
unsent size <account>
```

Space used by the mail, the average and biggest message, and an estimate for the whole mailbox. `--query` limits it to a search, `--scan 2000` sets how many messages to read.

## profile

```sh
unsent profile <account>
```

Address, total messages and threads, and the history id.
