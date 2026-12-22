# Use it from an agent (MCP)

`unsent mcp` runs Unsent as an [MCP](https://modelcontextprotocol.io) server over stdio. Every command becomes a tool, and:

- read-only tools are marked, so clients can trust them;
- email text in every result is wrapped and marked as untrusted, so an email can't pose as instructions;
- it still can't send; signing in, unlinking and the API key command aren't offered as tools.

## Connect your agent

::: code-group

```sh [Claude Code]
claude mcp add unsent -- unsent mcp
```

```json [Claude Desktop / Cursor]
{ "mcpServers": { "unsent": { "command": "unsent", "args": ["mcp"] } } }
```

:::

Claude Desktop reads that from `claude_desktop_config.json`, Cursor from `~/.cursor/mcp.json`. Any other client that supports MCP over stdio: command `unsent`, argument `mcp`.

## Lock it down

| Variable                             | Effect                                     |
| ------------------------------------ | ------------------------------------------ |
| `UNSENT_READ_ONLY=1`                 | Refuses every tool that changes something. |
| `UNSENT_ALLOW=search,thread,message` | Refuses every tool not listed.             |

```sh
claude mcp add unsent -e UNSENT_READ_ONLY=1 -- unsent mcp
```

Both apply to the command line too, and a refused command exits with code 8.
