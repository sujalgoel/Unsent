import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The notmuch command, pointed at one maildir through its own config file, so
// it never touches the user's main notmuch database.
export class Notmuch {
	private readonly env: NodeJS.ProcessEnv;

	constructor(maildir: string) {
		for (const d of ['cur', 'new', 'tmp'])
			mkdirSync(join(maildir, d), { recursive: true });
		const config = join(maildir, '.notmuch-config');
		if (!existsSync(config))
			writeFileSync(
				config,
				`[database]\npath=${maildir}\n[new]\ntags=\nignore=.gmail-sync.json;.notmuch-config\n[maildir]\nsynchronize_flags=false\n`,
			);
		this.env = { ...process.env, NOTMUCH_CONFIG: config };
		// a fresh maildir has no database until the first `notmuch new`
		if (!existsSync(join(maildir, '.notmuch')))
			this.run(['new', '--quiet']);
	}

	run(args: string[], input?: string): string {
		const r = spawnSync('notmuch', args, {
			encoding: 'utf8',
			env: this.env,
			maxBuffer: 256 << 20,
			...(input !== undefined ? { input } : {}),
		});
		if (r.error)
			throw new Error(
				'notmuch is not installed (brew install notmuch, or apt install notmuch).',
			);
		if (r.status !== 0)
			throw new Error(`notmuch ${args[0] ?? ''}: ${r.stderr.trim()}`);
		return r.stdout;
	}

	// Current tags by Message-ID (without the angle brackets).
	tags(): Map<string, string[]> {
		const out = new Map<string, string[]>();
		for (const line of this.run([
			'dump',
			'--format=batch-tag',
			'--',
			'*',
		]).split('\n')) {
			const m = /^(.*?)\s*-- id:(.+)$/.exec(line);
			if (!m) continue;
			const tags = (m[1] ?? '')
				.split(' ')
				.filter(Boolean)
				.map((t) => decodeURIComponent(t.slice(1)));
			out.set(decodeId(m[2] ?? ''), tags);
		}
		return out;
	}

	// Apply tag changes: each is a list like ["+a", "-b"] for one Message-ID.
	tag(changes: Map<string, string[]>): void {
		const lines = [...changes]
			.filter(([, ops]) => ops.length)
			.map(
				([id, ops]) =>
					`${ops.map((o) => `${o.slice(0, 1)}${encodeURIComponent(o.slice(1))}`).join(' ')} -- id:${encodeId(id)}`,
			);
		if (lines.length) this.run(['tag', '--batch'], `${lines.join('\n')}\n`);
	}
}

// notmuch quotes ids with special characters as id:"..." with "" for a quote.
const decodeId = (s: string) =>
	s.startsWith('"') ? s.slice(1, -1).replace(/""/g, '"') : s;
const encodeId = (s: string) =>
	/^[\w.@+-]+$/.test(s) ? s : `"${s.replace(/"/g, '""')}"`;
