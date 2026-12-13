// Offline unit tests: no Gmail account or network needed. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs } from '../src/cli/index.mjs';
import { buildRawMessage, encodeHeader } from '../src/drafts/index.mjs';
import {
	decodeEntities,
	htmlToText,
	extractContent,
	headerValue,
} from '../src/mail/index.mjs';
import { gmailRequest } from '../src/api/index.mjs';

const b64 = (s) => Buffer.from(s).toString('base64url');
const unpack = (raw) => Buffer.from(raw, 'base64url').toString('utf8');

test('parseArgs splits command, positionals and flags', () => {
	const r = parseArgs(['search', 'from:a', '--account', 'work', '--text']);
	assert.equal(r.command, 'search');
	assert.deepEqual(r.args, ['from:a']);
	assert.deepEqual(r.flags, { account: 'work', text: true });
});

test('encodeHeader leaves ASCII alone and encodes the rest', () => {
	assert.equal(encodeHeader('Hello'), 'Hello');
	assert.match(encodeHeader('Re: 🔴 Live'), /^=\?UTF-8\?B\?.+\?=$/);
});

test('buildRawMessage writes threading headers and a base64 body', () => {
	const raw = buildRawMessage({
		from: 'a@x.com',
		to: 'b@x.com',
		subject: 'Re: hi',
		body: 'line one\nline two',
		inReplyTo: '<m1@x>',
		references: '<m0@x> <m1@x>',
	});
	const text = unpack(raw);
	assert.match(text, /^From: a@x\.com\r\nTo: b@x\.com\r\n/);
	assert.match(text, /In-Reply-To: <m1@x>\r\nReferences: <m0@x> <m1@x>/);
	const body = text.split('\r\n\r\n')[1].replace(/\r\n/g, '');
	assert.equal(Buffer.from(body, 'base64').toString(), 'line one\nline two');
});

test('buildRawMessage leaves out empty optional headers', () => {
	const text = unpack(buildRawMessage({ from: 'a', to: 'b', body: '' }));
	assert.doesNotMatch(text, /Cc:|Bcc:|In-Reply-To:/);
});

test('decodeEntities and htmlToText make readable text', () => {
	assert.equal(decodeEntities('We&#39;re &amp; you'), "We're & you");
	const html = '<p>Hi&nbsp;there</p><script>x()</script><br>Bye';
	assert.equal(htmlToText(html), 'Hi there\n\nBye');
});

test('extractContent prefers text/plain and lists attachments', () => {
	const payload = {
		mimeType: 'multipart/mixed',
		parts: [
			{
				mimeType: 'multipart/alternative',
				parts: [
					{ mimeType: 'text/plain', body: { data: b64('plain') } },
					{ mimeType: 'text/html', body: { data: b64('<b>h</b>') } },
				],
			},
			{
				mimeType: 'application/pdf',
				filename: 'a.pdf',
				body: { attachmentId: 'att1', size: 10 },
			},
		],
	};
	const r = extractContent(payload);
	assert.equal(r.body, 'plain');
	assert.deepEqual(
		r.attachments.map((a) => a.filename),
		['a.pdf'],
	);
});

test('extractContent falls back to HTML when there is no text part', () => {
	const r = extractContent({
		mimeType: 'text/html',
		body: { data: b64('<p>only html</p>') },
	});
	assert.equal(r.body, 'only html');
});

test('headerValue is case-insensitive and empty when missing', () => {
	const m = { payload: { headers: [{ name: 'Subject', value: 'Hi' }] } };
	assert.equal(headerValue(m, 'subject'), 'Hi');
	assert.equal(headerValue(m, 'From'), '');
});

test('gmailRequest refuses any send path before any network call', async () => {
	await assert.rejects(
		gmailRequest({ email: 'a@x' }, '/messages/send', { method: 'POST' }),
		/not allowed/,
	);
	await assert.rejects(
		gmailRequest({ email: 'a@x' }, '/drafts/send', { method: 'POST' }),
		/not allowed/,
	);
});
