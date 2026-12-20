import type { CommandSpec, FlagSpec } from '../types/index.ts';

const q = (s: string): string =>
	`'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

// A fish completion script: commands with descriptions and each command's flags.
export function fishScript(
	specs: readonly CommandSpec[],
	global: readonly FlagSpec[],
): string {
	const names = specs.map((s) => s.name).join(' ');
	const cmds = specs.map(
		(s) =>
			`complete -c gmail -n "not __fish_seen_subcommand_from ${names}" -a ${s.name} -d ${q(s.summary)}`,
	);
	const flags = specs.flatMap((s) =>
		[...s.flags, ...global].map(
			(f) =>
				`complete -c gmail -n "__fish_seen_subcommand_from ${s.name}" -l ${f.name}${f.value ? ' -r' : ''} -d ${q(f.help)}`,
		),
	);
	return [
		'# gmail completion for fish. Install: gmail completion fish > ~/.config/fish/completions/gmail.fish',
		'complete -c gmail -f',
		...cmds,
		...flags,
		'',
	].join('\n');
}
