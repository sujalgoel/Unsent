# Drafts

gmail-cli writes drafts; you send them yourself in Gmail. See [how "never sends" works](/guide/never-sends).

## New drafts and replies

```sh
gmail draft <account> --to a@b.com [--cc ..] [--bcc ..] --subject "..." --body-file draft.txt
gmail draft <account> --reply <messageId> --body-file reply.txt
gmail draft <account> --reply-thread <threadId> --body-file reply.txt
gmail draft <account> --forward <messageId> [--to ..]
gmail draft <account> --eml message.eml
```

A reply lands **inside the original thread** in Gmail, with the right `In-Reply-To` and `References` headers.

| Flag             | What it does                                                          |
| ---------------- | --------------------------------------------------------------------- |
| `--all`          | Reply to everyone on the message.                                     |
| `--quote`        | Quote the original below your text.                                   |
| `--reply-thread` | Answer the newest message in a thread.                                |
| `--force`        | Skip the check that warns when a newer message arrived in the thread. |
| `--forward`      | Forward as a draft, attachments kept.                                 |
| `--from alias`   | Send-as address to use (`gmail aliases <account>` lists them).        |
| `--signature`    | Add your Gmail signature.                                             |
| `--markdown`     | Write the body in Markdown; the draft gets HTML.                      |
| `--body-file -`  | Read the body from stdin.                                             |
| `--attach file`  | Attach a file; repeat for more (25 MB in total).                      |
| `--dry-run`      | Show the draft without saving it.                                     |

## Edit, list, delete

```sh
gmail update-draft <account> <draftId> [--to ..] [--subject ..] [--body-file ..]
                   [--attach file]... [--remove-attach filename]...
gmail drafts <account> [--max 15]
gmail draft-show <account> <draftId>
gmail delete-draft <account> <draftId>
```

`update-draft` edits in place: anything you don't pass stays as it is, including the thread, formatting and existing attachments. `delete-draft` deletes it for good.
