# Link accounts

## Link an account

```sh
unsent link you@gmail.com
```

Prints a Google sign-in link (copied to the clipboard on macOS) with that account pre-selected. Open it and press Allow. Repeat for each account.

## See what's linked

```sh
unsent accounts
```

Wherever a command takes `<account>`, you can give the full address or any unique part of it (`work`, `personal`). Set `UNSENT_ACCOUNT=work` to use that account whenever you don't name one.

## Options

| Flag                       | What it does                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `--manual`                 | For a machine with no browser (a server, Docker): sign in on any device, then paste back the address of the page that fails to load. |
| `--read-only`              | Asks Google for read-only access. That account can't change anything, even by mistake.                                               |
| `--with contacts,calendar` | Also allows [contacts and calendar](/commands/extras).                                                                               |

## Where logins live

In `~/.config/gmail/accounts/`, one file per account, readable only by you. `UNSENT_CONFIG_DIR` moves the folder. To keep a login in the macOS Keychain or Linux Secret Service instead:

```sh
unsent token-store work keychain
```

`file` moves it back.

## Remove an account

```sh
unsent unlink work
```

Cancels the login at Google too (`--keep-access` skips that).
