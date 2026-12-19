import { addressOf } from '../mail/index.ts';
import type { ReplyInfo } from '../types/index.ts';

// Reply-all: To is the sender (or Reply-To); Cc is everyone else on the
// original, minus my own addresses and anyone already in To, each once.
export function replyAllRecipients(
	ctx: ReplyInfo,
	mine: readonly string[],
): { to: string; cc: string | undefined } {
	const own = new Set(mine.map((a) => a.toLowerCase()));
	const seen = new Set([addressOf(ctx.to), ...own]);
	const cc: string[] = [];
	for (const entry of ctx.allOthers) {
		const a = addressOf(entry);
		if (!seen.has(a)) {
			seen.add(a);
			cc.push(entry);
		}
	}
	return { to: ctx.to, cc: cc.length ? cc.join(', ') : undefined };
}
