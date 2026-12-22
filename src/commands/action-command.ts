import {
	actions,
	runChange,
	type ActionName,
	type Change,
} from '../organize/index.ts';
import type { CommandHandler } from '../types/index.ts';

// unsent archive|read|unread|star|unstar|important|unimportant|spam|unspam|trash|untrash
//   <account> <id...> | - | --query "<search>" [--all] [--threads] [--dry-run]
export function actionCommand(name: ActionName): CommandHandler {
	const a = actions[name];
	const change: Change =
		typeof a === 'string'
			? { add: [], remove: [], trash: a }
			: { add: a.add, remove: a.remove };
	return (args, flags) => runChange(name, args, flags, () => change);
}
