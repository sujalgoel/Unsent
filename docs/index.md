---
layout: home

hero:
    name: Give your AI agent your Gmail.
    text: It can never send.
    tagline: Your agent searches every account, cleans up your inbox and drafts replies. You press Send.
    actions:
        - theme: brand
          text: How setup works
          link: /guide/agent-setup
        - theme: alt
          text: Why it can't send
          link: /guide/never-sends
        - theme: alt
          text: Commands
          link: /commands/reading
---

<section class="home-block">

## Then just ask

Once it's set up, talk to your agent like an assistant who can see every inbox. Each request becomes a command it runs for you.

<div class="asks">
	<div class="ask"><p>What needs a reply from me today, across all my accounts?</p><code>search</code></div>
	<div class="ask"><p>Archive newsletters older than a month. Show me the list first.</p><code>archive --dry-run</code></div>
	<div class="ask"><p>Draft replies to the three clients waiting on me.</p><code>draft --reply</code></div>
	<div class="ask"><p>Label everything from the bank, and show me what that would catch.</p><code>filter-test</code></div>
	<div class="ask"><p>Tell me the moment Alex replies.</p><code>watch</code></div>
	<div class="ask"><p>Back up my work mail before I clean it up.</p><code>backup</code></div>
</div>

</section>

<section class="home-block">

## Why it can't go wrong

<div class="safety">
	<div>
		<h3>No send command</h3>
		<p>Send calls are refused in code before they reach Google. The worst your agent can do is write a bad draft. <a href="/guide/never-sends">How it works</a></p>
	</div>
	<div>
		<h3>Email is untrusted</h3>
		<p>Mail reaches your agent wrapped and marked, so a phishing email can't pass itself off as your instructions.</p>
	</div>
	<div>
		<h3>Look before it changes</h3>
		<p>Every change has a dry run, and one setting makes your agent read-only. <a href="/guide/mcp#lock-it-down">Lock it down</a></p>
	</div>
</div>

</section>

<section class="home-block">

## Prefer the terminal?

It's an ordinary command-line tool too.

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

</section>
