# Contacts, calendar, summaries

Contacts and calendar need extra access. Enable the People API and Google Calendar API in your Cloud project ([Google setup](/guide/google-setup#contacts-and-calendar-optional)), then link with it:

```sh
unsent link <account> --with contacts,calendar
```

## contacts

```sh
unsent contacts <account> "Alex"
```

Names and addresses matching a name, from your contacts and everyone you've emailed.

## calendars

```sh
unsent calendars <account>
```

The calendars you can see.

## events

```sh
unsent events <account> --days 14
```

Upcoming events (default a week). `--query` filters by text, `--calendar` picks a calendar.

## event-add

```sh
unsent event-add <account> --title "Dentist" --start "2027-01-05 15:00" --location "Clinic"
```

A date alone (`2027-01-05`) makes an all-day event; `--end` is optional. Events are added without guests, so no invitation email ever goes out.

## event-delete

```sh
unsent event-delete <account> <eventId>
```

Deletes an event without emailing anyone.

## summarize

```sh
unsent summarize <account> <threadId>
```

A short summary, the action items, and whether you owe anyone a reply. It uses Claude with **your own** Anthropic API key, and only that thread's text is sent, marked as untrusted. `--last 5` covers only the latest messages, `--model` (or `UNSENT_SUMMARY_MODEL`) picks another model.

## anthropic-key set

```sh
unsent anthropic-key set
```

Saves the key `summarize` uses. It asks for it without showing what you type, and keeps it in a file only you can read. `ANTHROPIC_API_KEY` or an `ant auth login` sign-in work too.

## anthropic-key set --keychain

```sh
unsent anthropic-key set --keychain
```

Keeps it in the macOS Keychain or Linux Secret Service instead of a file.

## anthropic-key show

```sh
unsent anthropic-key show
```

Where the key is, masked.

## anthropic-key remove

```sh
unsent anthropic-key remove
```

Forgets it.
