# Install

::: code-group

```sh [npm]
npm install -g unsent
```

```sh [Homebrew]
brew install sujalgoel/tap/unsent
```

```sh [One file]
curl -fsSL https://raw.githubusercontent.com/sujalgoel/Unsent/main/install.sh | sh
```

:::

- **npm** needs Node 20 or newer.
- **Homebrew** works on macOS and Linux.
- **One file** needs no Node: it downloads the binary for your machine, checks its SHA-256, and installs it to `~/.local/bin`.
- **Windows:** download `unsent-windows-x64.exe` from the [latest release](https://github.com/sujalgoel/Unsent/releases/latest) and save it as `unsent.exe`, or use npm.

Every option installs the same command, `unsent`. Run it on its own to check: it prints its help.

## Docker

Build the image:

```sh
docker build -t unsent https://github.com/sujalgoel/Unsent.git
```

Run it with your logins in a volume (never in the image):

```sh
docker run --rm -it -v ~/.config/gmail:/config unsent search "is:unread"
```

A container has no browser, so link accounts with `unsent link --manual`.

## From source

```sh
git clone https://github.com/sujalgoel/Unsent.git && cd Unsent && npm install && npm link
```

`npm install` also builds it.

Next: [Google setup](/guide/google-setup).
