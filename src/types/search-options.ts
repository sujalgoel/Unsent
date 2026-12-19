// How a search should run, from its flags.
export interface SearchOptions {
	max: number; // messages per page (and per account when not paging)
	all: boolean; // follow every page, up to a hard ceiling
	pageToken: string | undefined; // continue from a previous page
	headers: string[]; // extra headers to include
	body: boolean; // include each message's text
	maxBody: number; // trim bodies to this many characters (0 = no limit)
}
