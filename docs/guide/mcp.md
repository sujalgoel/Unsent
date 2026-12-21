# Use it from an agent (MCP)

`gmail mcp` runs gmail-cli as an [MCP](https://modelcontextprotocol.io) server over stdio. Every command becomes a tool, and:

- read-only tools are marked, so clients can trust them;
- email text in every result is wrapped and marked as untrusted, so an email can't pose as instructions;
- it still can't send; signing in, unlinking and the API key command aren't offered as tools.

## Connect your agent

::: code-group

```sh [Claude Code]
claude mcp add gmail -- gmail mcp
```

```json [Claude Desktop / Cursor]
{ "mcpServers": { "gmail": { "command": "gmail", "args": ["mcp"] } } }
```

:::

Claude Desktop reads that from `claude_desktop_config.json`, Cursor from `~/.cursor/mcp.json`. Any other client that supports MCP over stdio: command `gmail`, argument `mcp`.

## Lock it down

| Variable                            | Effect                                     |
| ----------------------------------- | ------------------------------------------ |
| `GMAIL_READ_ONLY=1`                 | Refuses every tool that changes something. |
| `GMAIL_ALLOW=search,thread,message` | Refuses every tool not listed.             |

```sh
claude mcp add gmail -e GMAIL_READ_ONLY=1 -- gmail mcp
```

Both apply to the command line too, and a refused command exits with code 8.
