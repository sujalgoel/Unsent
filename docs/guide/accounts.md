# Link accounts

```sh
gmail link                         # prints a Google sign-in link (copied to the clipboard on macOS)
gmail link me@work.com             # pre-selects that account
gmail accounts                     # what's linked
```

Repeat `gmail link` for each account. Wherever a command takes `<account>`, you can give the full address or any unique part of it (`work`, `personal`). Set `GMAIL_ACCOUNT=work` to use that account whenever you don't name one.

## Options

| Flag                       | What it does                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `--manual`                 | For a machine with no browser (a server, Docker): sign in on any device, then paste back the address of the page that fails to load. |
| `--read-only`              | Asks Google for read-only access. That account can't change anything, even by mistake.                                               |
| `--with contacts,calendar` | Also allows [contacts and calendar](/commands/extras).                                                                               |

## Where logins live

In `~/.config/gmail/accounts/`, one file per account, readable only by you. `GMAIL_CONFIG_DIR` moves the folder. To keep a login in the macOS Keychain or Linux Secret Service instead:

```sh
gmail token-store work keychain    # and `file` to move it back
```

To remove an account, `gmail unlink work` cancels the login at Google too (`--keep-access` skips that).
