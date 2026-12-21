# How "never sends" works

gmail-cli has **no send command**, and its request layer refuses any call to a send endpoint before it reaches Google. You review each draft in Gmail and press Send yourself.

Some features would make Gmail send mail by itself, so they're left out on purpose:

- filters that forward mail;
- auto-forwarding;
- turning the vacation auto-reply on (turning it off is allowed);
- calendar invitations: events are added without guests, and changes use `sendUpdates=none`.

## The permission, honestly

Google has no permission that allows drafts without also allowing sending. The `gmail.modify` scope this tool asks for is described by Google as "Read, compose, and send emails", and every other scope that can write drafts can send too. So the no-send promise comes from this tool's code, not from Google.

Treat the saved logins in `~/.config/gmail` like passwords: any program that reads them could send mail as you. For an agent that only needs to read, link with [`--read-only`](/guide/accounts) or set [`GMAIL_READ_ONLY=1`](/guide/mcp#lock-it-down).
