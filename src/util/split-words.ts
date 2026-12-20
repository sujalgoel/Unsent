interface State {
	out: string[];
	cur: string;
	quote: string | null;
	escaped: boolean;
	started: boolean; // a quote opened a word, even an empty one ("")
}

const flush = (s: State): void => {
	if (s.cur || s.started) s.out.push(s.cur);
	s.cur = '';
	s.started = false;
};

// One character inside quotes: the closing quote ends them, anything else is text.
function inQuote(s: State, ch: string): void {
	if (ch === s.quote) s.quote = null;
	else s.cur += ch;
}

// One character outside quotes: a quote opens, space separates, else text.
function outside(s: State, ch: string): void {
	if (ch === '"' || ch === "'") {
		s.quote = ch;
		s.started = true;
	} else if (/\s/.test(ch)) flush(s);
	else s.cur += ch;
}

// Split a typed command line into words the way a shell would: spaces separate,
// 'single' and "double" quotes group, a backslash escapes the next character.
export function splitWords(line: string): string[] {
	const s: State = {
		out: [],
		cur: '',
		quote: null,
		escaped: false,
		started: false,
	};
	for (const ch of line) {
		if (s.escaped) {
			s.cur += ch;
			s.escaped = false;
		} else if (ch === '\\' && s.quote !== "'") s.escaped = true;
		else if (s.quote) inQuote(s, ch);
		else outside(s, ch);
	}
	if (s.quote) throw new Error('A quote was not closed.');
	flush(s);
	return s.out;
}
