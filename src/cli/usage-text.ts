// The help text shown by `gmail` with no command.
export const usageText = `gmail: read and draft email in all your Gmail accounts.
It makes drafts only. It has no send command: you send drafts in Gmail.

  gmail accounts
  gmail search "<gmail query>" [--account work] [--max 15]
  gmail thread <account> <threadId>
  gmail message <account> <messageId>
  gmail attachment <account> <messageId> <attachmentId> <filename> <dir>
  gmail draft <account> --to a@b.com [--cc ..] [--bcc ..] --subject "..." --body-file draft.txt
  gmail draft <account> --reply <messageId> --body-file draft.txt
  gmail update-draft <account> <draftId> [the same flags as draft]
  gmail drafts <account> [--max 15]
  gmail link [email]

Search covers every account unless you name one with --account.
An account can be the full address or a unique part of it, like "work".
Output is JSON. Add --text to read it as plain text.`;
