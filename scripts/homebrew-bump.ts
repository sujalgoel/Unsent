// Prints the url and sha256 lines for the Homebrew formula from the version
// in package.json, once that version is on npm.
// Usage: node scripts/homebrew-bump.ts
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const { name, version } = JSON.parse(
	readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { name: string; version: string };
const url = `https://registry.npmjs.org/${name}/-/${name.split('/')[1] ?? name}-${version}.tgz`;
const res = await fetch(url);
if (!res.ok)
	throw new Error(
		`${url}: ${String(res.status)} (publish ${version} to npm first)`,
	);
const sha = createHash('sha256')
	.update(Buffer.from(await res.arrayBuffer()))
	.digest('hex');
console.log(`  url "${url}"\n  sha256 "${sha}"`);
