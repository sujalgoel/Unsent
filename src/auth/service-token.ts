import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gmailScope } from '../api/gmail-scope.ts';

interface ServiceKey {
	client_email: string;
	private_key: string;
	token_uri?: string;
}

const b64 = (v: object) => Buffer.from(JSON.stringify(v)).toString('base64url');

// The signed JWT a Workspace service account trades for a token that acts as
// `subject` (domain-wide delegation).
export function serviceAssertion(
	key: ServiceKey,
	subject: string,
	now = Date.now(),
): string {
	const iat = Math.floor(now / 1000);
	const claims = {
		iss: key.client_email,
		sub: subject,
		scope: gmailScope,
		aud: key.token_uri ?? 'https://oauth2.googleapis.com/token',
		iat,
		exp: iat + 3600,
	};
	const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64(claims)}`;
	const sig = createSign('RSA-SHA256')
		.update(unsigned)
		.sign(key.private_key)
		.toString('base64url');
	return `${unsigned}.${sig}`;
}

// The service account key file, checked.
export function readServiceKey(path: string): ServiceKey {
	const k = JSON.parse(readFileSync(path, 'utf8')) as Partial<ServiceKey> & {
		type?: string;
	};
	if (k.type !== 'service_account' || !k.client_email || !k.private_key)
		throw new Error(
			`${path} is not a service account key (type "service_account" with client_email and private_key).`,
		);
	return k as ServiceKey;
}
