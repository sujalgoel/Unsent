# Homebrew formula for gmail-cli, built from the npm package.
# Lives in the tap repo sujalgoel/homebrew-tap as Formula/gmail-cli.rb:
#   brew install sujalgoel/tap/gmail-cli
# For a new release, update url and sha256 (scripts/homebrew-bump.ts prints both).
class GmailCli < Formula
  desc "Read, search, organize and draft Gmail across accounts (never sends)"
  homepage "https://github.com/sujalgoel/gmail-cli"
  url "https://registry.npmjs.org/@sujalgoel/gmail-cli/-/gmail-cli-1.2.0.tgz"
  sha256 "92ffa43b8957e27af6f0ea9a5d47dfd8c48319dc1aafbc2e372738e69fdd7a06"
  license "MIT"

  depends_on "node"

  def install
    system "npm", "install", *std_npm_args
    bin.install_symlink Dir["#{libexec}/bin/*"]
  end

  test do
    # With no command it prints the help and exits 0; no account is needed.
    assert_match "gmail search", shell_output("#{bin}/gmail 2>&1")
  end
end
