#!/bin/sh
# Installs the Unsent single binary for this machine from GitHub releases and
# checks its SHA-256 before putting it on your PATH as the unsent command.
#   curl -fsSL https://raw.githubusercontent.com/sujalgoel/Unsent/main/install.sh | sh
# UNSENT_VERSION=2.0.0 picks a version (default: latest); UNSENT_DIR sets
# where it goes (default: ~/.local/bin). The older GMAIL_CLI_* names still work.
set -eu

repo="sujalgoel/Unsent"
version="${UNSENT_VERSION:-${GMAIL_CLI_VERSION:-latest}}"
dir="${UNSENT_DIR:-${GMAIL_CLI_DIR:-$HOME/.local/bin}}"

case "$(uname -s)" in
	Darwin) os=macos ;;
	Linux) os=linux ;;
	*) echo "unsent: no binary for $(uname -s); use npm install -g unsent" >&2; exit 1 ;;
esac
case "$(uname -m)" in
	arm64 | aarch64) arch=arm64 ;;
	x86_64 | amd64) arch=x64 ;;
	*) echo "unsent: no binary for $(uname -m); use npm install -g unsent" >&2; exit 1 ;;
esac

if [ "$version" = latest ]; then
	base="https://github.com/$repo/releases/latest/download"
else
	base="https://github.com/$repo/releases/download/v$version"
fi
base="${UNSENT_BASE_URL:-${GMAIL_CLI_BASE_URL:-$base}}"
file="unsent-$os-$arch"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
if ! curl -fsSL "$base/$file" -o "$tmp/$file" 2>/dev/null; then
	# Releases before 1.3.0 named the binary gmail-<os>-<arch>.
	file="gmail-$os-$arch"
	curl -fsSL "$base/$file" -o "$tmp/$file"
fi
curl -fsSL "$base/$file.sha256" -o "$tmp/$file.sha256"

expected="$(cut -d ' ' -f 1 "$tmp/$file.sha256")"
if command -v sha256sum >/dev/null 2>&1; then
	actual="$(sha256sum "$tmp/$file" | cut -d ' ' -f 1)"
else
	actual="$(shasum -a 256 "$tmp/$file" | cut -d ' ' -f 1)"
fi
if [ "$expected" != "$actual" ]; then
	echo "unsent: checksum mismatch for $file (expected $expected, got $actual). Nothing was installed." >&2
	exit 1
fi

mkdir -p "$dir"
mv "$tmp/$file" "$dir/unsent"
chmod 755 "$dir/unsent"
echo "Installed unsent to $dir/unsent (sha256 $actual)"
case ":$PATH:" in
	*":$dir:"*) ;;
	*) echo "Add $dir to your PATH to run it as: unsent" ;;
esac
