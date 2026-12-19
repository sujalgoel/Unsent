// The help text shown by `gmail` with no command.
export const usageText = `gmail: read and draft email in all your Gmail accounts.
It makes drafts only. It has no send command: you send drafts in Gmail.

  gmail accounts
  gmail search "<gmail query>" [--account work] [--max 15]
      [--all] [--page-token t] [--headers List-Id,...] [--body] [--max-body 500]
  gmail inbox | unread | today ["more terms"]   shortcuts, same flags as search
  gmail thread <account> <threadId>
  gmail message <account> <messageId>
  gmail attachment <account> <messageId> <attachmentId> <filename> <dir>
  gmail draft <account> --to a@b.com [--cc ..] [--bcc ..] --subject "..." --body-file draft.txt
  gmail draft <account> --reply <messageId> --body-file draft.txt
      add --attach file.pdf to attach a file; repeat it for more (25 MB in total)
  gmail update-draft <account> <draftId> [--to ..] [--subject ..] [--body-file ..]
      [--attach file]... [--remove-attach filename]...
      edits in place: anything you don't pass stays as it is
  gmail drafts <account> [--max 15]
  gmail delete-draft <account> <draftId>      deletes it for good
  gmail link [email]

Search covers every account unless you name one with --account.
An account can be the full address or a unique part of it, like "work".
Output is JSON. Add --text to read it as plain text.`;
