// Runs every live test file against one account, one after another.
// Usage: npm run test:live -- [account]
import { spawnSync } from 'node:child_process';

const ext = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const files = [
	'end-to-end',
	'end-to-end-search',
	'end-to-end-files',
	'end-to-end-compose',
	'end-to-end-organize',
	'end-to-end-output',
	'end-to-end-analytics',
	'end-to-end-watch',
	'end-to-end-auth',
	'end-to-end-backup',
	'end-to-end-notmuch',
	'end-to-end-settings',
	'end-to-end-google',
	'end-to-end-edges',
	'end-to-end-mcp-all',
	'end-to-end-push',
];
let failed = false;
for (const f of files) {
	console.log(`\n# ${f}`);
	const file = new URL(`./${f}.${ext}`, import.meta.url).pathname;
	const r = spawnSync('node', [file, ...process.argv.slice(2)], {
		stdio: 'inherit',
	});
	if (r.status !== 0) failed = true;
}
process.exitCode = failed ? 1 : 0;
