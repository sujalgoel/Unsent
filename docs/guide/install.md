# Install

::: code-group

```sh [npm]
npm install -g @sujalgoel/gmail-cli
```

```sh [Homebrew]
brew install sujalgoel/tap/gmail-cli
```

```sh [One file]
curl -fsSL https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/install.sh | sh
```

:::

- **npm** needs Node 20 or newer.
- **Homebrew** works on macOS and Linux.
- **One file** needs no Node: it downloads the binary for your machine, checks its SHA-256, and installs it to `~/.local/bin`.
- **Windows:** download `gmail-windows-x64.exe` from the [latest release](https://github.com/sujalgoel/gmail-cli/releases/latest), or use npm.

Run `gmail` on its own to check: it prints its help.

## Docker

Build the image:

```sh
docker build -t gmail-cli https://github.com/sujalgoel/gmail-cli.git
```

Run it with your logins in a volume (never in the image):

```sh
docker run --rm -it -v ~/.config/gmail:/config gmail-cli search "is:unread"
```

A container has no browser, so link accounts with `gmail link --manual`.

## From source

```sh
git clone https://github.com/sujalgoel/gmail-cli.git && cd gmail-cli && npm install && npm link
```

`npm install` also builds it.

Next: [Google setup](/guide/google-setup).
