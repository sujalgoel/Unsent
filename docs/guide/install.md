# Install

::: code-group

```sh [npm]
npm install -g @sujalgoel/gmail-cli    # Node 20 or newer
```

```sh [Homebrew]
brew install sujalgoel/tap/gmail-cli   # macOS or Linux
```

```sh [One file]
# no Node needed; checks the binary's SHA-256 before installing to ~/.local/bin
curl -fsSL https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/install.sh | sh
```

:::

**Windows:** download `gmail-windows-x64.exe` from the [latest release](https://github.com/sujalgoel/gmail-cli/releases/latest), or use npm.

Run `gmail` on its own to check: it prints its help.

## Docker

Logins stay in a volume, never in the image. A container has no browser, so link accounts with `--manual`.

```sh
docker build -t gmail-cli https://github.com/sujalgoel/gmail-cli.git
docker run --rm -it -v ~/.config/gmail:/config gmail-cli search "is:unread"
```

## From source

```sh
git clone https://github.com/sujalgoel/gmail-cli.git
cd gmail-cli
npm install        # also builds it
npm link
```

Next: [Google setup](/guide/google-setup).
