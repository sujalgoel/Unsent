import { gmailRequest } from '../api/index.ts';
import type { Account } from '../types/index.ts';

export interface RawMessage {
	id: string;
	threadId: string;
	labelIds: string[];
	internalDate: string;
	sizeEstimate: number;
	eml: Buffer;
}

interface ApiRaw {
	id: string;
	threadId: string;
	labelIds?: string[]; // absent on a message with no labels
	internalDate: string;
	sizeEstimate: number;
	raw: string;
}

// One message exactly as Gmail stores it (RFC 822), with its labels.
export async function fetchRaw(
	account: Account,
	id: string,
): Promise<RawMessage> {
	const m = await gmailRequest<ApiRaw>(account, `/messages/${id}`, {
		query: { format: 'raw' },
	});
	const { raw, labelIds = [], ...rest } = m;
	return { ...rest, labelIds, eml: Buffer.from(raw, 'base64url') };
}
