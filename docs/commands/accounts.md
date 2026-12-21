# Accounts and safety switches

## Accounts

```sh
gmail accounts
gmail setup [--client <downloaded.json>] [--force]
gmail link [email] [--manual] [--read-only] [--with contacts,calendar]
gmail token-store <account> keychain|file
gmail unlink <account> [--keep-access] [--dry-run]
gmail aliases <account>
```

See [link accounts](/guide/accounts) for what each one does.

## Environment variables

| Variable                    | Effect                                                      |
| --------------------------- | ----------------------------------------------------------- |
| `GMAIL_ACCOUNT=work`        | The account to use when a command doesn't name one.         |
| `GMAIL_CONFIG_DIR`          | Where logins and settings live (default `~/.config/gmail`). |
| `GMAIL_READ_ONLY=1`         | Refuse every command that changes something (exit 8).       |
| `GMAIL_ALLOW=search,thread` | Refuse every command not listed (exit 8).                   |
| `GMAIL_NO_CLIPBOARD=1`      | Don't copy the sign-in link to the clipboard.               |
| `GMAIL_SUMMARY_MODEL`       | The model `summarize` uses.                                 |
| `ANTHROPIC_API_KEY`         | Overrides a key saved with `gmail anthropic-key set`.       |
