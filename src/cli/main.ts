import { runCli } from './run-cli.ts';

// The entry point the single binary is built from (bin/gmail.ts uses top-level
// await, which a CommonJS bundle can't).
runCli(process.argv.slice(2)).then(
	(code) => {
		process.exitCode = code;
	},
	(e: unknown) => {
		console.error(e);
		process.exitCode = 1;
	},
);
