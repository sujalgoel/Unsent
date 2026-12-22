# Homebrew formula for gmail-cli, built from the npm package.
# Lives in the tap repo sujalgoel/homebrew-tap as Formula/gmail-cli.rb:
#   brew install sujalgoel/tap/gmail-cli
# For a new release, update url and sha256 (scripts/homebrew-bump.ts prints both).
class GmailCli < Formula
  desc "Read, search, organize and draft Gmail across accounts (no send command)"
  homepage "https://github.com/sujalgoel/gmail-cli"
  url "https://registry.npmjs.org/@sujalgoel/gmail-cli/-/gmail-cli-1.2.1.tgz"
  sha256 "0cf42cf6ba080aeaef1ae295a51d2a9a8a261421cdb0a66f85f64a070842740c"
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
