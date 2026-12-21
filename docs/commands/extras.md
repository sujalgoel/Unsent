# Contacts, calendar, summaries

## Contacts and calendar

Link with extra access first, and enable the People API and Google Calendar API in your Cloud project ([Google setup](/guide/google-setup#contacts-and-calendar-optional)):

```sh
gmail link <account> --with contacts,calendar
```

```sh
gmail contacts <account> "<name>"      # names and addresses, from contacts and everyone you've emailed
gmail calendars <account>
gmail events <account> [--days 7] [--query text] [--calendar id]
gmail event-add <account> --title "Dentist" --start "2027-01-05 15:00" [--end ..] [--location ..] [--dry-run]
gmail event-delete <account> <eventId> [--dry-run]
```

A date alone (`2027-01-05`) makes an all-day event. Events are added without guests and changed with `sendUpdates=none`, so no invitation or update email ever goes out.

## Thread summaries

```sh
gmail summarize <account> <threadId> [--last N] [--model <id>]
```

A short summary, the action items, and whether you owe anyone a reply. It uses Claude with **your own** Anthropic API key, and only that thread's text is sent (marked as untrusted).

Save the key once:

```sh
gmail anthropic-key set              # asks for it without showing what you type
gmail anthropic-key set --keychain   # macOS Keychain or Linux Secret Service instead of a file
gmail anthropic-key show             # where it is, masked
gmail anthropic-key remove
```

`ANTHROPIC_API_KEY` or an `ant auth login` sign-in work too. `GMAIL_SUMMARY_MODEL` changes the default model.
