<div align="center">
	<br />
	<p>
		<a href="https://gmail-cli.js.org"><img src="https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/docs/public/favicon.svg" width="96" alt="gmail-cli" /></a>
	</p>
	<h1>gmail-cli</h1>
	<p><strong>Give your AI agent your Gmail. It can never send.</strong></p>
	<p>
		<a href="https://www.npmjs.com/package/@sujalgoel/gmail-cli"><img src="https://img.shields.io/npm/v/@sujalgoel/gmail-cli.svg?maxAge=3600" alt="npm version" /></a>
		<a href="https://www.npmjs.com/package/@sujalgoel/gmail-cli"><img src="https://img.shields.io/npm/dt/@sujalgoel/gmail-cli.svg?maxAge=3600" alt="npm downloads" /></a>
		<a href="https://github.com/sujalgoel/gmail-cli/actions/workflows/check.yml"><img src="https://github.com/sujalgoel/gmail-cli/actions/workflows/check.yml/badge.svg" alt="Tests status" /></a>
		<a href="https://github.com/sujalgoel/gmail-cli/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/@sujalgoel/gmail-cli.svg" alt="MIT license" /></a>
	</p>
</div>

## About

gmail-cli lets your AI agent (Claude Code, Cursor, Codex, anything with MCP) work across all your Gmail accounts: search, read, organize, manage filters, watch for replies, back up and draft. It has no send command, so the worst an agent can do is write a bad draft.

- Every account at once, through the official Gmail API
- Replies are drafts inside the right thread; you press Send
- Email text reaches the agent marked as untrusted
- Dry runs on every change, and a read-only mode

## Setup

Paste this one line into your AI agent:

```text
Fetch https://raw.githubusercontent.com/sujalgoel/gmail-cli/main/docs/public/agent-setup.md and follow it to set up gmail-cli for me.
```

Or install it yourself:

```sh
npm install -g @sujalgoel/gmail-cli
```

```sh
brew install sujalgoel/tap/gmail-cli
```

## Links

- [Documentation](https://gmail-cli.js.org)
- [Setup guide](https://gmail-cli.js.org/guide/google-setup)
- [Command reference](https://gmail-cli.js.org/commands/reading)
- [Changelog](https://github.com/sujalgoel/gmail-cli/blob/main/CHANGELOG.md)
- [npm](https://www.npmjs.com/package/@sujalgoel/gmail-cli)

## Contributing

Bug reports and pull requests are welcome on [GitHub](https://github.com/sujalgoel/gmail-cli/issues). Run `npm run check` before opening one.
