# Homebrew formula for gmail-cli, built from the npm package.
# Lives in the tap repo sujalgoel/homebrew-tap as Formula/gmail-cli.rb:
#   brew install sujalgoel/tap/gmail-cli
# For a new release, update url and sha256 (scripts/homebrew-bump.ts prints both).
class GmailCli < Formula
  desc "Read, search, organize and draft Gmail across accounts (never sends)"
  homepage "https://github.com/sujalgoel/gmail-cli"
  url "https://registry.npmjs.org/@sujalgoel/gmail-cli/-/gmail-cli-1.1.0.tgz"
  sha256 "a72e0fe83f88c57b034cfa8eb40db6f01be2a3695fc39279f9d262ac9974040a"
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
