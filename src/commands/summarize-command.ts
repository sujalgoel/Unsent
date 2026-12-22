import { anthropicKey, envSetting, resolveAccount } from '../config/index.ts';
import { ApiError, gmailRequest } from '../api/index.ts';
import { flagText } from '../flags/index.ts';
import { fullMessage, threadUrl } from '../mail/index.ts';
import { summarizeThread } from '../summary/index.ts';
import type { Flags, FullMessage, GmailMessage } from '../types/index.ts';

const USAGE =
	'Usage: unsent summarize <account> <threadId> [--last N] [--model <id>]';

// A summary from Claude, the client loaded only when one is asked for. The
// SDK's error for missing credentials names its options, so say what to do.
async function summarize(model: string, messages: FullMessage[]) {
	const { default: Anthropic } = await import('@anthropic-ai/sdk');
	try {
		// ANTHROPIC_API_KEY wins; then a key saved with `unsent anthropic-key set`;
		// then the SDK's own sources (an `ant auth login` sign-in)
		const saved = process.env['ANTHROPIC_API_KEY']
			? undefined
			: anthropicKey.load()?.key;
		const client = new Anthropic(saved ? { apiKey: saved } : {});
		return await summarizeThread(client, model, messages);
	} catch (e) {
		if (/authentication method/i.test((e as Error).message))
			throw new Error(
				'No Anthropic credentials. Save a key with `unsent anthropic-key set`, sign in with `ant auth login`, or set ANTHROPIC_API_KEY.',
				{ cause: e },
			);
		// keep the HTTP status, so exit codes match the rest of the tool
		// (401 login, 404 unknown model, 429 rate limited, 5xx service)
		if (e instanceof Anthropic.APIError && typeof e.status === 'number')
			throw new ApiError(`Anthropic: ${e.message}`, e.status);
		throw e;
	}
}

// unsent summarize <account> <threadId> [--last N] [--model claude-opus-5-5]
// A short summary of a thread, its action items and who owes a reply, from
// Claude with your own Anthropic credentials (ANTHROPIC_API_KEY, or a sign-in
// with `ant auth login`). The thread text is sent to Anthropic; nothing else is.
export async function summarizeCommand(
	[accountName, threadId]: string[],
	flags: Flags,
) {
	if (!threadId) throw new Error(USAGE);
	const account = resolveAccount(accountName);
	const thread = await gmailRequest<{
		id: string;
		messages?: GmailMessage[];
	}>(account, `/threads/${threadId}`, { query: { format: 'full' } });
	const last = Number(flagText(flags.last) ?? 0) || 0;
	const messages = (thread.messages ?? [])
		.map((m) => fullMessage(account, m))
		.slice(-last || 0);
	const model =
		flagText(flags.model) ??
		envSetting('SUMMARY_MODEL') ??
		'claude-opus-5-5';
	const summary = await summarize(model, messages);
	return {
		account: account.email,
		threadId: thread.id,
		link: threadUrl(account.email, thread.id),
		messages: messages.length,
		model,
		summary,
	};
}
