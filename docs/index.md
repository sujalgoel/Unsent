---
layout: home

hero:
    name: Every Gmail account, from your terminal.
    text: It never sends.
    tagline: Search all your accounts at once, read threads, organize, manage filters, back up, and write drafts that land in the right thread. Or let your AI agent do it.
    actions:
        - theme: brand
          text: Get started
          link: /guide/
        - theme: alt
          text: Command reference
          link: /commands/reading
        - theme: alt
          text: GitHub
          link: https://github.com/sujalgoel/gmail-cli

features:
    - title: Every account at once
      details: One search runs across all your linked Gmail accounts, newest first, through the official Gmail API.
    - title: Drafts, never sends
      details: Replies are filed inside the right thread as drafts. There is no send command, and send calls are refused in code.
    - title: Built for agents
      details: An MCP server with every command as a tool, read-only modes, and email text marked as untrusted.
    - title: Organize and automate
      details: Archive and label by search, manage filters as code, watch for replies, back up incrementally, sync with notmuch.
---

## Set it up with your AI agent

<div class="agent-line"><div>

Paste this one line into Claude Code, Cursor, Codex or any agent that can run commands:

```text
Fetch https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/docs/public/agent-setup.md and follow it to set up gmail-cli for me.
```

</div></div>

It installs gmail, walks you through the Google Cloud clicks only you can do, links your accounts and connects itself. [Read what the agent will follow](https://github.com/sujalgoel/gmail-cli/blob/main/docs/public/agent-setup.md).

## Or install it yourself

::: code-group

```sh [npm]
npm install -g @sujalgoel/gmail-cli
```

```sh [Homebrew]
brew install sujalgoel/tap/gmail-cli
```

```sh [One file]
curl -fsSL https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/install.sh | sh
```

:::

Then follow [Google setup](/guide/google-setup) once and [link your accounts](/guide/accounts).
