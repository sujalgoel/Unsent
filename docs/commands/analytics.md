# Analytics

```sh
gmail top-senders <account> [--query "in:inbox"] [--scan 500] [--top 20] [--by domain]
gmail stats <account>
gmail size <account> [--query "<search>"] [--scan 2000]
gmail profile <account>
```

| Command       | What it shows                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| `top-senders` | Who sends you the most, with unread counts and their latest subject. `--by domain` groups by domain.     |
| `stats`       | Totals for the mailbox, Gmail's folders, and every label, biggest first.                                 |
| `size`        | Space used by the matching mail, the average and biggest message, and an estimate for the whole mailbox. |
| `profile`     | Address, total messages and threads, history id.                                                         |

```sh
gmail top-senders work --query "category:promotions" --by domain --format csv --fields sender,messages,unread
```
