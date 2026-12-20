import { gmailRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';

// The Message-ID header of a raw message, if it has one.
const messageIdOf = (eml: Buffer): string | undefined =>
	/^message-id:\s*(<[^>\r\n]+>)/im.exec(
		eml.subarray(0, 64 * 1024).toString('utf8'),
	)?.[1];

// Put one raw message back into the mailbox (messages.import: as if it had
// arrived, never sent anywhere). Skips it when a message with the same
// Message-ID is already there, so running a restore twice adds nothing.
export async function importMessage(
	account: Account,
	eml: Buffer,
	labelIds: string[],
): Promise<{ id?: string; skipped?: string }> {
	const mid = messageIdOf(eml);
	if (mid) {
		const found = await gmailRequest<{ messages?: { id: string }[] }>(
			account,
			'/messages',
			{
				query: {
					q: `rfc822msgid:${mid}`,
					maxResults: '1',
					includeSpamTrash: 'true',
				},
			},
		);
		if (found.messages?.length) return { skipped: mid };
	}
	const r = await gmailRequest<{ id: string }>(account, '/messages/import', {
		method: 'POST',
		query: { internalDateSource: 'dateHeader', neverMarkSpam: 'true' },
		body: { raw: eml.toString('base64url'), labelIds },
	});
	return { id: r.id };
}
