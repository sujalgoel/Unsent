# Watch for mail

## watch

```sh
unsent watch "from:client@example.com" --timeout 2h
```

Waits for new mail matching the search, prints it and exits `0`. It gives up after `--timeout` (default `30m`, at most `24h`) with exit code `7`. Each check (every `--interval`, default `30s`) is one small call to Gmail's history; the search only runs when something new arrived, and mail that was already there never counts. `--account` watches one account.

Chain it with anything:

```sh
unsent watch "from:client@example.com" --timeout 2h && say "client replied"
```

## watch --stream

```sh
unsent watch "is:unread in:inbox" --stream --timeout 8h
```

Keeps going and prints each new match as one JSON line, for piping into other tools. It isn't offered over MCP.

## push-start

```sh
unsent push-start <account> --topic projects/<project>/topics/<topic>
```

Has Gmail notify a Google Cloud Pub/Sub topic on changes (`--label INBOX` for just one label). The topic must be in the same Cloud project as your OAuth client, and `gmail-api-push@system.gserviceaccount.com` needs publish rights on it. Gmail stops after 7 days unless you run it again.

## push-stop

```sh
unsent push-stop <account>
```

Ends the notifications.
