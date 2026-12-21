# Watch for mail

## watch

```sh
gmail watch "<search>" [--account a] [--timeout 30m] [--interval 30s] [--stream]
```

Waits for new mail matching the search, prints it and exits `0`. It gives up after `--timeout` (default `30m`, at most `24h`) with exit code `7`. Each check is one small call to Gmail's history; the search only runs when something new arrived, and mail that was already there never counts.

```sh
gmail watch "from:client@example.com" --timeout 2h && say "client replied"
gmail watch "is:unread in:inbox" --stream --timeout 8h | while read -r m; do echo "$m" | jq -r .subject; done
```

`--stream` keeps going and prints each new match as one JSON line. It isn't offered over MCP.

## Push notifications (Pub/Sub)

```sh
gmail push-start <account> --topic projects/<project>/topics/<topic> [--label INBOX]
gmail push-stop <account>
```

Has Gmail notify a Google Cloud Pub/Sub topic on changes. The topic must be in the same Cloud project as your OAuth client, and `gmail-api-push@system.gserviceaccount.com` needs publish rights on it. Gmail stops after 7 days unless you run `push-start` again.
