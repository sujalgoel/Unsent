import { requestTimeoutMs } from '../api/index.ts';

// The signed-in account's address and message count.
export async function fetchProfile(
	accessToken: string,
): Promise<{ emailAddress: string; messagesTotal: number }> {
	const res = await fetch(
		'https://gmail.googleapis.com/gmail/v1/users/me/profile',
		{
			headers: { authorization: `Bearer ${accessToken}` },
			signal: AbortSignal.timeout(requestTimeoutMs),
		},
	);
	if (!res.ok)
		throw new Error(`Could not read the Gmail profile (${res.status}).`);
	return (await res.json()) as {
		emailAddress: string;
		messagesTotal: number;
	};
}
