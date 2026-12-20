// The mbox format (mboxrd): each message starts with a "From " line, and any
// body line that starts with ">*From " gets one more ">" so it can't be
// mistaken for the next message. Line endings are LF.
const MAX_MESSAGES = 200_000; // a fixed ceiling when reading

const asctime = (ms: number) => {
	const d = new Date(ms);
	const s = d.toUTCString(); // "Mon, 21 Dec 2026 10:00:00 GMT"
	const [, day = '', date = '', mon = '', year = '', time = ''] =
		/^(\w+), (\d+) (\w+) (\d+) ([\d:]+)/.exec(s) ?? [];
	// asctime pads the day with a space ("Jan  1"); toUTCString gives "01"
	return `${day} ${mon} ${String(Number(date)).padStart(2, ' ')} ${time} ${year}`;
};

export const mbox = {
	entry(eml: Buffer, internalDate: number): string {
		const body = eml
			.toString('utf8')
			.replace(/\r\n/g, '\n')
			.replace(/^(>*From )/gm, '>$1');
		return `From MAILER-DAEMON ${asctime(internalDate)}\n${body.endsWith('\n') ? body : `${body}\n`}\n`;
	},
	read(text: string): Buffer[] {
		const parts = text
			.replace(/\r\n/g, '\n')
			.split(/^From [^\n]*\n/m)
			.slice(1, MAX_MESSAGES + 1);
		return parts.map((p) =>
			Buffer.from(
				p
					.replace(/\n$/, '')
					.replace(/^>(>*From )/gm, '$1')
					.replace(/\n/g, '\r\n'),
			),
		);
	},
};
