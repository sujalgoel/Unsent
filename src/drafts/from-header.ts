import type { SendAs } from '../types/index.ts';
import { encodeHeader } from './encode-header.ts';

// "Display Name <email>" (name encoded if it isn't plain ASCII), or the bare email.
export function fromHeader(s: SendAs): string {
	if (!s.name) return s.email;
	const name = /^[\x20-\x7e]+$/.test(s.name)
		? `"${s.name.replace(/"/g, '')}"`
		: encodeHeader(s.name);
	return `${name} <${s.email}>`;
}
