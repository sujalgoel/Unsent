import type { Flags } from './flags.ts';

// A command takes its positional arguments and flags and returns its result.
export type CommandHandler = (args: string[], flags: Flags) => unknown;
