import { spawnSync } from 'node:child_process';

const SERVICE = 'gmail-cli';

const run = (cmd: string, args: string[], input?: string) =>
	spawnSync(cmd, args, { encoding: 'utf8', ...(input ? { input } : {}) });

// The OS keychain: macOS Keychain through `security`, Linux Secret Service
// through `secret-tool`. Each account's refresh token is one item.
export const keychain = {
	available(): boolean {
		const bin = process.platform === 'darwin' ? 'security' : 'secret-tool';
		return run('sh', ['-c', `command -v ${bin}`]).status === 0;
	},
	read(email: string): string | undefined {
		const r =
			process.platform === 'darwin'
				? run('security', [
						'find-generic-password',
						'-s',
						SERVICE,
						'-a',
						email,
						'-w',
					])
				: run('secret-tool', [
						'lookup',
						'service',
						SERVICE,
						'account',
						email,
					]);
		const v = r.status === 0 ? r.stdout.trim() : '';
		return v || undefined;
	},
	write(email: string, token: string): void {
		const r =
			process.platform === 'darwin'
				? // through stdin (security -i), so the token never shows in `ps`
					run(
						'security',
						['-i'],
						`add-generic-password -U -s ${SERVICE} -a "${email}" -w "${token}"\n`,
					)
				: run(
						'secret-tool',
						[
							'store',
							'--label',
							`${SERVICE} ${email}`,
							'service',
							SERVICE,
							'account',
							email,
						],
						token,
					);
		if (r.status !== 0)
			throw new Error(
				`Could not save to the keychain: ${r.stderr.trim()}`,
			);
	},
	remove(email: string): void {
		if (process.platform === 'darwin')
			run('security', [
				'delete-generic-password',
				'-s',
				SERVICE,
				'-a',
				email,
			]);
		else
			run('secret-tool', ['clear', 'service', SERVICE, 'account', email]);
	},
};
