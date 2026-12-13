// A fixed ceiling on every call to Google, so a stuck connection fails instead
// of hanging forever.
export const requestTimeoutMs = 30_000;
