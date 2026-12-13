import { decodeEntities } from './decode-entities.mjs';

// A readable plain-text version of an HTML email body.
export function htmlToText(html) {
	const text = String(html ?? '')
		.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<\/(p|div|tr|li|h\d)>/gi, '\n')
		.replace(/<[^>]+>/g, '');
	return decodeEntities(text)
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}
