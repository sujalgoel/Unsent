// Google describes gmail.modify as "Read, compose, and send emails", and both
// messages.send and drafts.send accept it. Gmail has no scope that allows drafts
// without also allowing sending, so this tool does not rely on the scope to stop
// sending: it has no send command, and gmailRequest() refuses any /send path.
export const gmailScope = 'https://www.googleapis.com/auth/gmail.modify';
