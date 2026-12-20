import type { CommandSpec, FlagSpec } from '../types/index.ts';

const esc = (s: string): string =>
	s.replace(/'/g, "'\\''").replace(/[[\]:]/g, '\\$&');

const flagLine = (f: FlagSpec): string =>
	`'${f.repeat ? '*' : ''}--${f.name}[${esc(f.help)}]${f.value ? `:${f.value}:` : ''}'`;

// Account names come from `gmail accounts` itself, so new logins complete too.
const HEAD = `#compdef gmail
# gmail completion for zsh. Install: gmail completion zsh > "\${fpath[1]}/_gmail"
_gmail_accounts() {
  local -a accts
  accts=(\${(f)"$(gmail accounts --format tsv --fields email 2>/dev/null | tail -n +2)"})
  _describe 'account' accts
}`;

// A zsh completion script: commands with their summaries, each command's
// flags, and account names where an account goes.
export function zshScript(
	specs: readonly CommandSpec[],
	global: readonly FlagSpec[],
): string {
	const flagsOf = (s: CommandSpec) =>
		[...s.flags, ...global].map(flagLine).join(' ');
	const cases = specs.map(
		(s) =>
			`    (${s.name}) _arguments ${flagsOf(s)} '*: :_gmail_accounts' ;;`,
	);
	const cmds = specs.map((s) => `    '${s.name}:${esc(s.summary)}'`);
	return `${HEAD}
_gmail() {
  local -a cmds
  cmds=(
${cmds.join('\n')}
  )
  if (( CURRENT == 2 )); then _describe 'command' cmds; return; fi
  local cmd=\${words[2]}
  shift words; (( CURRENT-- ))
  case $cmd in
${cases.join('\n')}
  esac
}
_gmail "$@"
`;
}
