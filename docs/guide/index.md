# Introduction

gmail-cli reads and drafts email across **all your Gmail accounts** from one command, through the official Gmail API.

Search every account at once:

```sh
gmail search "from:stripe newer_than:7d"
```

Read a whole conversation:

```sh
gmail thread work 19f1f193de0b7594 --text
```

Reply inside that thread, as a draft:

```sh
gmail draft work --reply 19f1f193de0b7594 --body-file reply.txt
```

It can search, read, download attachments, organize, manage filters and settings, watch for new mail, back up, and write, edit and delete drafts. **It cannot send.** It has no send command, and its request layer refuses any send call before it reaches Google. You review each draft in Gmail and press Send yourself.

## Who it's for

- **You, in a terminal:** one search across every inbox, readable threads, replies that thread properly.
- **Scripts:** JSON, CSV, TSV, NDJSON or YAML output, `--fields`, distinct exit codes, `--dry-run` on everything that changes mail.
- **AI agents:** an [MCP server](/guide/mcp) with every command as a tool, read-only modes, and email text marked as untrusted so an email can't pose as instructions.

## Where to start

1. [Set it up with your AI agent](/guide/agent-setup) in one line, or [install it yourself](/guide/install).
2. [Google setup](/guide/google-setup): your own Google Cloud app, about 5 minutes, once.
3. [Link your accounts](/guide/accounts).
4. Browse the [command reference](/commands/reading).
