#!/bin/sh
# Installs the gmail single binary for this machine from GitHub releases and
# checks its SHA-256 before putting it on your PATH.
#   curl -fsSL https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/install.sh | sh
# GMAIL_CLI_VERSION=1.2.0 picks a version (default: latest); GMAIL_CLI_DIR sets
# where it goes (default: ~/.local/bin).
set -eu

repo="sujalgoel/gmail-cli"
version="${GMAIL_CLI_VERSION:-latest}"
dir="${GMAIL_CLI_DIR:-$HOME/.local/bin}"

case "$(uname -s)" in
	Darwin) os=macos ;;
	Linux) os=linux ;;
	*) echo "gmail: no binary for $(uname -s); use npm install -g @sujalgoel/gmail-cli" >&2; exit 1 ;;
esac
case "$(uname -m)" in
	arm64 | aarch64) arch=arm64 ;;
	x86_64 | amd64) arch=x64 ;;
	*) echo "gmail: no binary for $(uname -m); use npm install -g @sujalgoel/gmail-cli" >&2; exit 1 ;;
esac

if [ "$version" = latest ]; then
	base="https://github.com/$repo/releases/latest/download"
else
	base="https://github.com/$repo/releases/download/v$version"
fi
base="${GMAIL_CLI_BASE_URL:-$base}"
file="gmail-$os-$arch"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
curl -fsSL "$base/$file" -o "$tmp/$file"
curl -fsSL "$base/$file.sha256" -o "$tmp/$file.sha256"

expected="$(cut -d ' ' -f 1 "$tmp/$file.sha256")"
if command -v sha256sum >/dev/null 2>&1; then
	actual="$(sha256sum "$tmp/$file" | cut -d ' ' -f 1)"
else
	actual="$(shasum -a 256 "$tmp/$file" | cut -d ' ' -f 1)"
fi
if [ "$expected" != "$actual" ]; then
	echo "gmail: checksum mismatch for $file (expected $expected, got $actual). Nothing was installed." >&2
	exit 1
fi

mkdir -p "$dir"
mv "$tmp/$file" "$dir/gmail"
chmod 755 "$dir/gmail"
echo "Installed gmail to $dir/gmail (sha256 $actual)"
case ":$PATH:" in
	*":$dir:"*) ;;
	*) echo "Add $dir to your PATH to run it as: gmail" ;;
esac
