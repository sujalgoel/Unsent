import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default tseslint.config(
	{
		ignores: [
			'node_modules/',
			'dist/',
			'docs/node_modules/',
			'docs/.vitepress/dist/',
			'docs/.vitepress/cache/',
		],
	},
	js.configs.recommended,
	...tseslint.configs.strictTypeChecked,
	{
		files: ['**/*.ts'],
		languageOptions: {
			globals: globals.node,
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
			},
		},
		rules: {
			// 1. Check every return value: no promise left floating or misused.
			'@typescript-eslint/no-floating-promises': 'error',
			'@typescript-eslint/no-misused-promises': 'error',
			'@typescript-eslint/require-await': 'error',
			'@typescript-eslint/return-await': ['error', 'in-try-catch'],
			'no-void': 'error',
			// A catch that does nothing hides a failure.
			'no-empty': ['error', { allowEmptyCatch: false }],
			// 2. A function fits on one screen.
			'max-lines-per-function': [
				'error',
				{ max: 60, skipBlankLines: true, skipComments: true },
			],
			complexity: ['error', 12],
			'max-depth': ['error', 3],
			eqeqeq: ['error', 'always'],
			'@typescript-eslint/restrict-template-expressions': [
				'error',
				{ allowNumber: true },
			],
		},
	},
	{
		files: ['eslint.config.mjs'],
		...tseslint.configs.disableTypeChecked,
	},
	// the docs site's config and theme: plain JavaScript, outside the TS project
	{
		files: ['docs/**/*.js', 'docs/**/*.mjs'],
		...tseslint.configs.disableTypeChecked,
		languageOptions: { globals: { ...globals.browser, ...globals.node } },
	},
);
