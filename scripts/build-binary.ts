// Builds a single executable for this machine's OS and CPU: bundles the CLI
// into one file with esbuild, then wraps it with Node's single executable
// application support (node --build-sea). Writes unsent-<os>-<arch> (.exe on
// Windows) and a .sha256 file beside it, in release.nosync/ (RELEASE_DIR).
// install.sh fetches that name and installs it as the unsent command.
// Usage: node scripts/build-binary.ts (SEA_NODE=/path/to/official/node if this
// Node was built without single executables, as Homebrew's is)
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

// fileURLToPath, not .pathname: on Windows .pathname is "/D:/a/..." and
// path.join turns that into "D:\D:\a\...".
const root = fileURLToPath(new URL('..', import.meta.url));
// .nosync keeps the 100+ MB binary on this machine (the folder isn't synced)
// resolve, not join: an absolute RELEASE_DIR must stay absolute
const out = resolve(root, process.env.RELEASE_DIR || 'release.nosync');
const OS: Partial<Record<NodeJS.Platform, string>> = {
	darwin: 'macos',
	linux: 'linux',
	win32: 'windows',
};
const os = OS[process.platform] ?? process.platform;
const name = `unsent-${os}-${process.arch}${process.platform === 'win32' ? '.exe' : ''}`;
const bundle = join(out, 'unsent.cjs');
const exe = join(out, name);
const { version } = JSON.parse(
	readFileSync(join(root, 'package.json'), 'utf8'),
) as { version: string };

mkdirSync(out, { recursive: true });
await build({
	entryPoints: [join(root, 'src/cli/main.ts')],
	bundle: true,
	platform: 'node',
	format: 'cjs',
	target: 'node22',
	outfile: bundle,
	define: { 'process.env.UNSENT_VERSION': JSON.stringify(version) },
	logLevel: 'warning',
});
const config = join(out, 'sea-config.json');
writeFileSync(
	config,
	JSON.stringify({
		main: bundle,
		output: exe,
		disableExperimentalSEAWarning: true,
		useCodeCache: false,
	}),
);
rmSync(exe, { force: true });
// Some Node builds (Homebrew's) leave single executables out: SEA_NODE points at
// an official nodejs.org binary instead. CI's setup-node binaries have it.
const nodeBin = process.env.SEA_NODE || process.execPath;
execFileSync(nodeBin, ['--build-sea', config], { stdio: 'inherit' });
// macOS refuses to run a binary whose signature no longer matches: re-sign ad hoc.
if (process.platform === 'darwin')
	execFileSync('codesign', ['--sign', '-', '--force', exe]);
const sum = createHash('sha256').update(readFileSync(exe)).digest('hex');
writeFileSync(`${exe}.sha256`, `${sum}  ${name}\n`);
rmSync(config);
rmSync(bundle);
console.log(`${exe}\n${sum}`);
