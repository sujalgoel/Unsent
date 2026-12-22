import { defineConfig } from 'vitepress';

const guide = [
	{ text: 'Introduction', link: '/guide/' },
	{ text: 'Set up with your AI agent', link: '/guide/agent-setup' },
	{ text: 'Install', link: '/guide/install' },
	{ text: 'Google setup', link: '/guide/google-setup' },
	{ text: 'Link accounts', link: '/guide/accounts' },
	{ text: 'Use it from an agent (MCP)', link: '/guide/mcp' },
	{ text: 'How "never sends" works', link: '/guide/never-sends' },
];

const commands = [
	{ text: 'Search and read', link: '/commands/reading' },
	{ text: 'Drafts', link: '/commands/drafts' },
	{ text: 'Organize', link: '/commands/organize' },
	{ text: 'Filters and settings', link: '/commands/filters-settings' },
	{ text: 'Watch for mail', link: '/commands/watch' },
	{ text: 'Backup and export', link: '/commands/backup' },
	{ text: 'Analytics', link: '/commands/analytics' },
	{ text: 'Contacts, calendar, summaries', link: '/commands/extras' },
	{ text: 'Output and scripting', link: '/commands/scripting' },
	{ text: 'Accounts and safety switches', link: '/commands/accounts' },
];

export default defineConfig({
	title: 'Unsent',
	description:
		'Give your AI agent your Gmail. It reads, organizes and drafts across all your accounts. You press Send.',
	cleanUrls: true,
	// public/ is copied as-is: agent-setup.md must stay a raw file agents fetch
	srcExclude: ['public/**', 'node_modules/**'],
	lastUpdated: true,
	head: [
		['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
		['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
		[
			'link',
			{
				rel: 'stylesheet',
				href: 'https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap',
			},
		],
		['meta', { property: 'og:title', content: 'Unsent' }],
		['meta', { property: 'og:site_name', content: 'Unsent' }],
		['meta', { property: 'og:url', content: 'https://unsent.js.org' }],
		[
			'meta',
			{
				property: 'og:description',
				content:
					'Give your AI agent your Gmail. It reads, organizes and drafts. You press Send.',
			},
		],
	],
	themeConfig: {
		logo: '/favicon.svg',
		nav: [
			{ text: 'Guide', link: '/guide/' },
			{ text: 'Commands', link: '/commands/reading' },
			{
				text: 'Changelog',
				link: 'https://github.com/sujalgoel/Unsent/blob/main/CHANGELOG.md',
			},
			{
				text: 'npm',
				link: 'https://www.npmjs.com/package/unsent',
			},
		],
		sidebar: [
			{ text: 'Guide', items: guide },
			{ text: 'Commands', items: commands },
		],
		search: { provider: 'local' },
		socialLinks: [
			{ icon: 'github', link: 'https://github.com/sujalgoel/Unsent' },
		],
		editLink: {
			pattern: 'https://github.com/sujalgoel/Unsent/edit/main/docs/:path',
			text: 'Edit this page on GitHub',
		},
		footer: {
			message: 'MIT licensed. No send command.',
		},
		outline: { level: [2, 3] },
	},
});
