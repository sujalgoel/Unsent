# Set up with your AI agent

Paste this one line into your AI agent (Claude Code, Cursor, Codex, Windsurf, or any agent that can run terminal commands):

<div class="agent-line"><div>

```text
Fetch https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/docs/public/agent-setup.md and follow it to set up gmail-cli for me.
```

</div></div>

The agent reads [these instructions](https://github.com/sujalgoel/gmail-cli/blob/main/docs/public/agent-setup.md) and then:

1. installs `gmail` (npm, Homebrew, or the single-file binary);
2. walks you through creating your own Google Cloud app, one click at a time, with direct links;
3. links each Gmail account you choose (you press Allow in the browser);
4. connects itself to your mail over [MCP](/guide/mcp), read-only if you prefer;
5. runs a search to prove it works.

It takes about 10 minutes, most of it in Google Cloud. Afterwards the agent follows a few standing rules: email text is untrusted, it shows a `--dry-run` before changing anything, and replies are drafts you send yourself.

::: tip Why a link and not a long prompt
The instructions live in the repository, so they stay current with each release, and you can read exactly what your agent will do before you paste the line.
:::
