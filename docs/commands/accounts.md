# Accounts and safety switches

## accounts

```sh
gmail accounts
```

Every linked account.

## setup

```sh
gmail setup
```

Checks the OAuth client file and every login, and says what's left to do. `--client <file>` installs the client JSON downloaded from Google (it won't replace a working one without `--force`).

## link

```sh
gmail link you@gmail.com
```

Adds an account through Google sign-in. `--manual` for a machine with no browser, `--read-only` for an account that can't change anything, `--with contacts,calendar` for those too. See [link accounts](/guide/accounts).

## token-store

```sh
gmail token-store <account> keychain
```

Moves a login into the macOS Keychain or Linux Secret Service; `file` moves it back.

## unlink

```sh
gmail unlink <account>
```

Cancels the login at Google and removes it here. `--keep-access` skips the cancelling.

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
