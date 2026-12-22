import type { CommandSpec, FlagSpec } from '../types/index.ts';

// A bash completion script: command names, each command's flags, and account
// names from `unsent accounts` for the word after the command.
export function bashScript(
	specs: readonly CommandSpec[],
	global: readonly FlagSpec[],
): string {
	const g = global.map((f) => `--${f.name}`).join(' ');
	const cases = specs
		.map(
			(s) =>
				`    ${s.name}) flags="${s.flags.map((f) => `--${f.name}`).join(' ')} ${g}" ;;`,
		)
		.join('\n');
	return `# unsent completion for bash. Install: unsent completion bash > ~/.local/share/bash-completion/completions/unsent
_unsent() {
  local cur=\${COMP_WORDS[COMP_CWORD]} cmd=\${COMP_WORDS[1]} flags=""
  if [[ $COMP_CWORD -eq 1 ]]; then
    COMPREPLY=($(compgen -W "${specs.map((s) => s.name).join(' ')}" -- "$cur")); return
  fi
  case $cmd in
${cases}
  esac
  if [[ $cur == -* ]]; then COMPREPLY=($(compgen -W "$flags" -- "$cur")); return; fi
  if [[ $COMP_CWORD -eq 2 ]]; then
    COMPREPLY=($(compgen -W "$(unsent accounts --format tsv --fields email 2>/dev/null | tail -n +2)" -- "$cur"))
  fi
}
complete -F _unsent unsent
`;
}
