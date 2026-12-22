# Introduction

Unsent gives your AI agent your Gmail, **without the ability to send**.

Your agent (Claude Code, Cursor, Codex, or anything that speaks [MCP](/guide/mcp)) can search every one of your accounts at once, read whole threads, archive and label, manage filters, watch for replies, back up, and write drafts that land inside the right thread. It can't send any of them. You read each draft in Gmail and press Send yourself.

## Why "can't send" matters

Giving an agent email access is useful and risky: one wrong step and it emails your boss, or obeys instructions hidden in a phishing email. Unsent removes the step that can't be undone:

- **No send command**, and its request layer refuses any send call before it reaches Google.
- **Email text is untrusted.** It reaches the agent wrapped and marked, so an email can't pose as instructions.
- **Dry runs everywhere.** Anything that changes mail can be previewed first.
- **Read-only when you want it.** One setting, `UNSENT_READ_ONLY=1`, and the agent can only look.

The details are in [how "never sends" works](/guide/never-sends).

## Where to start

1. [Set it up with your AI agent](/guide/agent-setup): paste a line, about 10 minutes.
2. Or do it yourself: [install](/guide/install), [Google setup](/guide/google-setup), [link accounts](/guide/accounts), [connect your agent](/guide/mcp).
3. Browse the [command reference](/commands/reading) to see everything your agent can do.

## Without an agent

It's an ordinary command-line tool too, `unsent`, good for scripts:

```sh
unsent search "from:stripe newer_than:7d"
```

JSON, CSV, TSV, NDJSON or YAML output, `--fields`, distinct exit codes, and `--dry-run` on everything that changes mail. See [output and scripting](/commands/scripting).
