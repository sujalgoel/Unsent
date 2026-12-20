// How a watch runs, from its flags.
export interface WatchOptions {
	query: string;
	timeoutMs: number; // stop after this long (always set, at most 24 h)
	intervalMs: number; // how often to check (at least 5 s)
	stream: boolean; // keep going and print every match, instead of stopping at the first
}
