// How many single-letter edits turn one word into another.
function distance(a: string, b: string): number {
	let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const row = [i];
		for (let j = 1; j <= b.length; j++)
			row[j] = Math.min(
				(prev[j] ?? 0) + 1,
				(row[j - 1] ?? 0) + 1,
				(prev[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
			);
		prev = row;
	}
	return prev[b.length] ?? 0;
}

// " Did you mean: search?" for a mistyped command, or '' when nothing is close.
export function didYouMean(word: string, names: readonly string[]): string {
	const near = names.filter((n) => distance(n, word) <= 2).slice(0, 4);
	return near.length ? ` Did you mean: ${near.join(', ')}?` : '';
}
