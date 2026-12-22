---
layout: home

hero:
    name: Give your AI agent your Gmail.
    text: It can never send.
    tagline: Paste one line into Claude Code, Cursor or Codex. Your agent reads every account, cleans up your inbox, manages filters and drafts replies inside the right thread. You read the drafts and press Send.
    actions:
        - theme: brand
          text: Set it up with your agent
          link: /guide/agent-setup
        - theme: alt
          text: Why it can't send
          link: /guide/never-sends
        - theme: alt
          text: Commands
          link: /commands/reading

features:
    - title: One line to set up
      details: Your agent installs it, walks you through the Google clicks only you can do, links your accounts and connects itself. About 10 minutes.
    - title: It can never send
      details: There's no send command, and send calls are refused in code. The worst your agent can do is write a bad draft.
    - title: Every account, one agent
      details: Work, personal, side project. One request searches and acts across all of them, through the official Gmail API.
    - title: Safe by default
      details: Email text reaches the agent marked as untrusted, every change has a dry run, and you can make it read-only with one setting.
---

## Set it up with your AI agent

<div class="agent-line"><div>

Paste this one line into Claude Code, Cursor, Codex or any agent that can run commands:

```text
Fetch https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/docs/public/agent-setup.md and follow it to set up gmail-cli for me.
```

</div></div>

[Read exactly what your agent will follow](https://github.com/sujalgoel/gmail-cli/blob/main/docs/public/agent-setup.md).

## Then just ask

Once it's connected, talk to your agent the way you'd talk to an assistant who can see your inbox:

- "What needs a reply from me today, across all my accounts?"
- "Find every invoice from last month and list the amounts."
- "Archive newsletters older than a month. Show me the list first."
- "Draft replies to the three clients waiting on me."
- "Make a filter that labels everything from the bank, and show me what it would catch."
- "Watch for Alex's reply and tell me when it lands."

Each of these is a [command](/commands/reading) your agent runs for you, with a dry run before anything changes.

## Prefer the terminal?

It's a normal command-line tool too:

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
