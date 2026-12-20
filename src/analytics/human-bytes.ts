// Bytes as people read them: 512 B, 1.4 KB, 23.1 MB, 2.05 GB.
export function humanBytes(n: number): string {
	const units = ['B', 'KB', 'MB', 'GB', 'TB'];
	let v = n,
		i = 0;
	while (v >= 1024 && i < units.length - 1) {
		v /= 1024;
		i++;
	}
	return i === 0
		? `${String(v)} B`
		: `${v.toFixed(v < 10 ? 2 : 1)} ${units[i] ?? ''}`;
}
