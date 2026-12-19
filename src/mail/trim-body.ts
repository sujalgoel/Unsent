// A body cut to at most `max` characters (0 means no limit), marked when cut.
export function trimBody(text: string, max: number): string {
	if (!max || text.length <= max) return text;
	return `${text.slice(0, max).trimEnd()} …[${text.length - max} more characters]`;
}
