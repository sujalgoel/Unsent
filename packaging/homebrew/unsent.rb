# Homebrew formula for Unsent, built from the npm package. It installs the
# gmail command.
# Lives in the tap repo sujalgoel/homebrew-tap as Formula/unsent.rb:
#   brew install sujalgoel/tap/unsent
# For a new release, update url and sha256 (scripts/homebrew-bump.ts prints both).
class Unsent < Formula
  desc "Read, search, organize and draft Gmail across accounts (no send command)"
  homepage "https://unsent.js.org"
  # TODO: 1.3.0 isn't on npm yet. After publishing, run scripts/homebrew-bump.ts
  # and replace these two lines with the url and sha256 it prints:
  # url "https://registry.npmjs.org/unsent/-/unsent-1.3.0.tgz"
  # sha256 "TODO"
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
