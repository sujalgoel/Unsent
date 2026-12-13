// Query string asking Gmail for message metadata with only these headers.
export function metadataQuery(headers: readonly string[]): string {
	const q = new URLSearchParams({ format: 'metadata' });
	for (const h of headers) q.append('metadataHeaders', h);
	return q.toString();
}
