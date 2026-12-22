# Homebrew formula for Unsent, built from the npm package. It installs the
# unsent command.
# Lives in the tap repo sujalgoel/homebrew-tap as Formula/unsent.rb:
#   brew install sujalgoel/tap/unsent
# For a new release, update url and sha256 (scripts/homebrew-bump.ts prints both).
class Unsent < Formula
  desc "Read, search, organize and draft Gmail across accounts (no send command)"
  homepage "https://unsent.js.org"
  url "https://registry.npmjs.org/unsent/-/unsent-2.0.0.tgz"
  sha256 "d63dd4429f5740748790e647637dae116a30d8ab5beda1fd8e43eeba4b87af3a"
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
