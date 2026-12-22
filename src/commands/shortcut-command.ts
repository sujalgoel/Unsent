import type { CommandHandler } from '../types/index.ts';
import { searchCommand } from './search-command.ts';

// The search behind each shortcut. `today` is computed when it runs.
const shortcuts: Record<string, () => string> = {
	inbox: () => 'in:inbox',
	unread: () => 'is:unread in:inbox',
	today: () => {
		const d = new Date();
		return `after:${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
	},
};

// unsent inbox|unread|today ["more search terms"] [same flags as search]
export function shortcutCommand(name: keyof typeof shortcuts): CommandHandler {
	const base = shortcuts[name];
	if (!base) throw new Error(`Unknown shortcut ${name}`);
	return ([extra = ''], flags) =>
		searchCommand([`${base()} ${extra}`.trim()], flags);
}
