# Drafts

gmail-cli writes drafts; you send them yourself in Gmail. See [how "never sends" works](/guide/never-sends).

## New draft

```sh
gmail draft <account> --to a@b.com --subject "Hello" --body-file draft.txt
```

Also takes `--cc` and `--bcc`. A draft may have no recipient yet.

## Reply

```sh
gmail draft <account> --reply <messageId> --body-file reply.txt
```

The reply lands **inside the original thread** in Gmail, with the right `In-Reply-To` and `References` headers.

## Reply to a thread

```sh
gmail draft <account> --reply-thread <threadId> --body-file reply.txt
```

Answers the newest message in the thread.

## Forward

```sh
gmail draft <account> --forward <messageId> --to someone@example.com
```

Forwards as a draft, attachments kept.

## Draft from an .eml file

```sh
gmail draft <account> --eml message.eml
```

Saves a complete email file as a draft.

## Draft options

| Flag            | What it does                                                          |
| --------------- | --------------------------------------------------------------------- |
| `--all`         | Reply to everyone on the message.                                     |
| `--quote`       | Quote the original below your text.                                   |
| `--force`       | Skip the check that warns when a newer message arrived in the thread. |
| `--from alias`  | Send-as address to use (`gmail aliases <account>` lists them).        |
| `--signature`   | Add your Gmail signature.                                             |
| `--markdown`    | Write the body in Markdown; the draft gets HTML.                      |
| `--body-file -` | Read the body from stdin.                                             |
| `--attach file` | Attach a file; repeat for more (25 MB in total).                      |
| `--dry-run`     | Show the draft without saving it.                                     |

## update-draft

```sh
gmail update-draft <account> <draftId> --body-file new.txt
```

Edits in place: anything you don't pass stays as it is, including the thread, formatting and existing attachments. Also takes `--to`, `--subject`, `--attach file` and `--remove-attach filename`.

## drafts

```sh
gmail drafts <account>
```

Lists your drafts (`--max 15`).

## draft-show

```sh
gmail draft-show <account> <draftId>
```

Shows one draft in full.

## delete-draft

```sh
gmail delete-draft <account> <draftId>
```

Deletes it for good.

## aliases

```sh
gmail aliases <account>
```

Your send-as addresses, for `--from`.
