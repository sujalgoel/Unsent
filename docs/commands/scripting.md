# Output and scripting

## Formats and fields

Every command takes these:

| Flag                                          | What it does                                                                                                   |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `--format json\|text\|tsv\|csv\|ndjson\|yaml` | JSON by default. `--text` is short for `--format text`: readable mail, YAML for anything else.                 |
| `--fields id,from,subject,headers.List-Id`    | Only these fields, in this order. Dotted paths reach inside.                                                   |
| `--safe`                                      | Strips hidden characters and wraps email text in markers, so an AI agent can't take an email for instructions. |
| `--dry-run`                                   | On anything that changes something: show what would happen, change nothing.                                    |

```sh
unsent search "has:attachment newer_than:7d" --format csv --fields account,from,subject > attachments.csv
```

## Exit codes

| Code | Meaning                                                                 |
| ---- | ----------------------------------------------------------------------- |
| `0`  | OK                                                                      |
| `1`  | Other error                                                             |
| `2`  | Usage: a wrong command, flag or id                                      |
| `3`  | Login missing or expired                                                |
| `4`  | Not found                                                               |
| `5`  | Still rate-limited after retries                                        |
| `6`  | Google-side error                                                       |
| `7`  | A `watch` timed out                                                     |
| `8`  | Refused: read-only mode, `UNSENT_ALLOW`, or an account linked read-only |

## schema

```sh
unsent schema
```

Every command, flag, format and exit code, as JSON.

## completion

```sh
unsent completion zsh > "${fpath[1]}/_unsent"
```

Tab completion, account names included. `bash` and `fish` work too.

## shell

```sh
unsent shell
```

Type commands without `unsent` in front. `help` lists them, `exit` leaves, and a typo suggests the closest command.

## cache-clear

```sh
unsent cache-clear
```

Forgets search results saved with `search --cache`.

Calls to Google are retried with backoff when Google rate-limits you or has a hiccup.
