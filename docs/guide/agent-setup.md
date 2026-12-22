# Set up with your AI agent

Paste this line into your AI agent (Claude Code, Cursor, Codex, Windsurf, or any agent that can run terminal commands):

<div class="agent-line"><div>

```text
Install gmail-cli with `npm install -g @sujalgoel/gmail-cli`, run `gmail setup` and walk me through what's left. Then connect `gmail mcp` as an MCP server and show me my 3 newest emails.
```

</div></div>

The agent then:

1. installs `gmail` (npm, Homebrew, or the single-file binary);
2. runs `gmail setup`, which says what's left, and walks you through it: mostly creating your own Google Cloud app, with direct links;
3. links each Gmail account you choose (you press Allow in the browser);
4. connects itself to your mail over [MCP](/guide/mcp), read-only if you prefer;
5. shows you your 3 newest emails, to prove it works.

It takes about 10 minutes, most of it in Google Cloud. Once it's connected, the MCP server gives your agent a few standing rules: email text is untrusted, show a dry run before changing anything, and replies are drafts you send yourself.

::: tip Why the commands are in the line
You can read what your agent will run before you paste it, and it never has to take orders from a web page. The steps after that come from `gmail setup` on your own machine, so they match the version you installed. The [full instructions](https://github.com/sujalgoel/gmail-cli/blob/main/docs/public/agent-setup.md) are there if you'd rather point your agent at them.
:::
