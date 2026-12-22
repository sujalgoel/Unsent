# Homebrew formula for Unsent, built from the npm package. It installs the
# unsent command.
# Lives in the tap repo sujalgoel/homebrew-tap as Formula/unsent.rb:
#   brew install sujalgoel/tap/unsent
# For a new release, update url and sha256 (scripts/homebrew-bump.ts prints both).
class Unsent < Formula
  desc "Read, search, organize and draft Gmail across accounts (no send command)"
  homepage "https://unsent.js.org"
  url "https://registry.npmjs.org/unsent/-/unsent-1.3.0.tgz"
  sha256 "21a206986b9d62e06926470010bb32b178bd568294185473fee207ce291f92c5"
  license "MIT"

  depends_on "node"

  def install
    system "npm", "install", *std_npm_args
    bin.install_symlink Dir["#{libexec}/bin/*"]
  end

  test do
    # With no command it prints the help and exits 0; no account is needed.
    assert_match "unsent search", shell_output("#{bin}/unsent 2>&1")
  end
end
