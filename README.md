<div align="center">
	<br />
	<p>
		<a href="https://unsent.js.org"><img src="https://raw.githubusercontent.com/sujalgoel/Unsent/main/docs/public/favicon.svg?v=2" width="96" alt="Unsent" /></a>
	</p>
	<h1>Unsent</h1>
    <p><strong>Give your AI agent your Gmail. Keep the Send button.</strong></p>
	<p>
		<a href="https://www.npmjs.com/package/unsent"><img src="https://img.shields.io/npm/v/unsent.svg?maxAge=3600" alt="npm version" /></a>
		<a href="https://www.npmjs.com/package/unsent"><img src="https://img.shields.io/npm/dt/unsent.svg?maxAge=3600" alt="npm downloads" /></a>
		<a href="https://github.com/sujalgoel/Unsent/actions/workflows/check.yml"><img src="https://github.com/sujalgoel/Unsent/actions/workflows/check.yml/badge.svg" alt="Tests status" /></a>
		<a href="https://github.com/sujalgoel/Unsent/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/unsent.svg" alt="MIT license" /></a>
	</p>
</div>

## About

Unsent lets your AI agent (Claude Code, Cursor, Codex, anything with MCP) work across all your Gmail accounts: search, read, organize, manage filters, watch for replies, back up and draft. It has no send command: replies wait in Gmail as drafts until you press Send. [What that promise covers](https://unsent.js.org/guide/never-sends).

- Every account at once, through the official Gmail API
- Replies are drafts inside the right thread; you press Send
- Email text reaches the agent marked as untrusted
- Dry runs on every change, and a read-only mode

## Setup

Paste this line into your AI agent:

```text
Install Unsent with `npm install -g unsent`, run `gmail setup` and walk me through what's left. Then connect `gmail mcp` as an MCP server and show me my 3 newest emails.
```

Or install it yourself (either way, the command is `gmail`):

```sh
npm install -g unsent
```

```sh
brew install sujalgoel/tap/unsent
```

## Links

- [Documentation](https://unsent.js.org)
- [Setup guide](https://unsent.js.org/guide/google-setup)
- [Command reference](https://unsent.js.org/commands/reading)
- [Changelog](https://github.com/sujalgoel/Unsent/blob/main/CHANGELOG.md)
- [npm](https://www.npmjs.com/package/unsent)

## Contributing

Bug reports and pull requests are welcome on [GitHub](https://github.com/sujalgoel/Unsent/issues). Run `npm run check` before opening one.
