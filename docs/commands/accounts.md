# Accounts and safety switches

## accounts

```sh
unsent accounts
```

Every linked account.

## setup

```sh
unsent setup
```

Checks the OAuth client file and every login, and says what's left to do. `--client <file>` installs the client JSON downloaded from Google (it won't replace a working one without `--force`).

## link

```sh
unsent link you@gmail.com
```

Adds an account through Google sign-in. `--manual` for a machine with no browser, `--read-only` for an account that can't change anything, `--with contacts,calendar` for those too. See [link accounts](/guide/accounts).

## token-store

```sh
unsent token-store <account> keychain
```

Moves a login into the macOS Keychain or Linux Secret Service; `file` moves it back.

## unlink

```sh
unsent unlink <account>
```

Cancels the login at Google and removes it here. `--keep-access` skips the cancelling.

## Environment variables

| Variable                     | Effect                                                      |
| ---------------------------- | ----------------------------------------------------------- |
| `UNSENT_ACCOUNT=work`        | The account to use when a command doesn't name one.         |
| `UNSENT_CONFIG_DIR`          | Where logins and settings live (default `~/.config/gmail`). |
| `UNSENT_READ_ONLY=1`         | Refuse every command that changes something (exit 8).       |
| `UNSENT_ALLOW=search,thread` | Refuse every command not listed (exit 8).                   |
| `UNSENT_NO_CLIPBOARD=1`      | Don't copy the sign-in link to the clipboard.               |
| `UNSENT_SUMMARY_MODEL`       | The model `summarize` uses.                                 |
| `ANTHROPIC_API_KEY`          | Overrides a key saved with `unsent anthropic-key set`.      |
