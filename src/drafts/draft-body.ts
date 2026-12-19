import { gmailRequest } from '../api/index.ts';
import { extractContent, htmlToText } from '../mail/index.ts';
import type {
	Account,
	AttachmentFile,
	DraftInput,
	GmailMessage,
	ReplyInfo,
	SendAs,
} from '../types/index.ts';
import { forwardBlock } from './forward-block.ts';
import { markdownToHtml } from './markdown-to-html.ts';
import { quoteOriginal } from './quote-original.ts';
import { textToHtml } from './text-to-html.ts';

interface Body {
	text: string;
	html: string;
	files: AttachmentFile[];
	subject: string | undefined; // set when forwarding ("Fwd: …")
}

const append = (b: Body, more: { text: string; html: string }): void => {
	b.text += more.text;
	b.html += more.html;
};

async function quoted(account: Account, ctx: ReplyInfo) {
	const m = await gmailRequest<GmailMessage>(
		account,
		`/messages/${ctx.messageId}`,
		{
			query: { format: 'full' },
		},
	);
	return quoteOriginal(extractContent(m.payload).body, ctx.from, ctx.date);
}

// The draft's text and HTML: your words (Markdown if asked), then the Gmail
// signature, then a forwarded message or the quoted original.
export async function draftBody(
	account: Account,
	input: DraftInput,
	ctx: ReplyInfo | undefined,
	sendAs: SendAs,
): Promise<Body> {
	const own = input.body ?? '';
	const html = input.markdown ? markdownToHtml(own) : textToHtml(own);
	const b: Body = { text: own, html, files: [], subject: undefined };
	if (input.signature && sendAs.signature)
		append(b, {
			text: `\n\n-- \n${htmlToText(sendAs.signature)}`,
			html: `<br><div class="gmail_signature">${sendAs.signature}</div>`,
		});
	if (input.forwardId) {
		const f = await forwardBlock(account, input.forwardId);
		append(b, f);
		b.files.push(...f.files);
		b.subject = f.subject;
	}
	if (input.quote && ctx) append(b, await quoted(account, ctx));
	return b;
}
