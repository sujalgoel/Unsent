// Command-line flags: "--name value" is a string, a bare "--name" is true, and
// a flag given more than once with values ("--attach a --attach b") is a list.
export type Flags = Record<string, string | true | string[]>;
